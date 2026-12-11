import { useState } from "react";
import { verRecorrido } from "../api.js";
import ComoFunciona from "../components/ComoFunciona.jsx";
import Etiquetas from "../components/Etiquetas.jsx";
import Icono from "../components/Icono.jsx";

// Los 4 componentes, en el orden en que se ejecutan (backend/app/procesador.py).
// Cada uno trae una explicación corta y ejemplos para entenderlo sin leer el código.
const PIEZAS = [
  {
    clave: "vacio", nombre: "Revisión de vacío", archivo: "procesador.py", codigo: "if not texto.strip():",
    pregunta: "¿El mensaje tiene texto?",
    que: "Quita los espacios del mensaje. Si no queda nada, el ticket va a revisión humana y el clasificador ni siquiera se llama.",
    ejemplos: [
      ['"No puedo iniciar sesión"', "Tiene texto: pasa al clasificador"],
      ['"   " (solo espacios)', "Vacío: revisión humana"],
      ['"" (nada)', "Vacío: revisión humana"],
    ],
  },
  {
    clave: "clasificador", nombre: "Clasificador", archivo: "clasificadores.py", codigo: "clasificador.clasificar(texto)",
    pregunta: "¿Qué categoría y qué prioridad?",
    que: "Propone la categoría buscando palabras clave. Prioridad alta solo si la operación está detenida Y no hay alternativa.",
    ejemplos: [
      ['"olvidé mi contraseña"', "acceso, normal"],
      ['"me cobraron dos veces"', "facturacion, normal"],
      ['"cajas paradas y no hay otra forma"', "falla_tecnica, alta"],
      ['"me sale un aviso"', "No reconoce nada: ambiguo, revisión humana"],
    ],
  },
  {
    clave: "validador", nombre: "Validador", archivo: "validador.py", codigo: "validar(respuesta)",
    pregunta: "¿La propuesta cumple el contrato?",
    que: "No decide nada: revisa la propuesta del clasificador con 4 reglas. Si una sola falla, la rechaza completa.",
    ejemplos: [
      ['categoria: "acceso"', "✓ permitida"],
      ['categoria: "urgente"', "✗ no existe esa categoría"],
      ["revision: false", "✓ es booleano"],
      ['revision: "false"', "✗ es texto, no booleano"],
    ],
  },
  {
    clave: "resultado", nombre: "Resultado", archivo: "procesador.py", codigo: 'return {"id": ticket_id, **salida}',
    pregunta: "¿A dónde va el ticket?",
    que: "Arma la respuesta final con el id original. Si algo falló antes, sale otro / normal / revision: true.",
    ejemplos: [
      ["Todo pasó", "Va directo a su área"],
      ["Vacío, ambiguo o rechazado", "Revisión humana"],
      ["El clasificador falló", "Solo ese ticket va a revisión; el lote sigue"],
    ],
  },
];

// Ejemplos de cada regla del validador: uno que pasa y uno que falla.
const REGLAS = {
  "Categoría permitida": ['"acceso", "facturacion", "falla_tecnica" u "otro"', '"urgente"'],
  "Prioridad permitida": ['"alta" o "normal"', '"maxima"'],
  "Revisión es sí o no (booleano)": ["true o false", '"false" (con comillas es texto)'],
  "Motivo con texto": ['"Reporta un cobro doble."', '"" (vacío)'],
};

const ESTADO = { ok: ["bien", "Pasó"], alerta: ["alerta", "Alerta"], omitido: ["cerrar", "No se usó"] };

const EJEMPLOS = [
  { nombre: "Claro y urgente", camino: "Pasa los 4 pasos y sale con prioridad alta.", texto: "El sistema de ventas se cierra al confirmar cualquier pedido. Tenemos todas las cajas paradas y no hay otra forma de registrar pedidos." },
  { nombre: "Ambiguo", camino: "El clasificador no reconoce el área y lo manda a revisión.", texto: "Desde el cambio de ayer me sale un aviso y no me deja avanzar. ¿Me ayudan?" },
  { nombre: "Vacío", camino: "Se detiene en el paso 1: el clasificador no se usa.", texto: "   " },
  { nombre: "Respuesta del chat", camino: "Usa la respuesta real que dio un chat de IA.", texto: "Desde esta mañana la impresora de facturas no imprime y no podemos entregar ninguna factura a los clientes. No tenemos otra impresora." },
  { nombre: "Respuesta inválida", camino: "El validador rechaza la propuesta en el paso 3.", texto: "No me carga la página de reportes desde el lunes." },
];

const CLASIFICADORES = [
  ["simulado", "Normal", "El clasificador de siempre."],
  ["roto_invalida", "Responde mal", "Devuelve valores que no existen: el validador debe rechazarlos."],
  ["roto_error", "No responde", "Lanza un error: el ticket va a revisión y el lote sigue."],
];

export default function PasoAPaso() {
  const [texto, setTexto] = useState(EJEMPLOS[0].texto);
  const [clasificador, setClasificador] = useState("simulado");
  const [pasos, setPasos] = useState(null); // lo que registró el backend
  const [paso, setPaso] = useState(-1); // hasta qué paso se ha avanzado
  const [elegida, setElegida] = useState(0); // pieza que se explica en el panel
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function enviar(e) {
    e.preventDefault();
    setCargando(true);
    setError("");
    try {
      const { pasos: registrados } = await verRecorrido(texto, clasificador);
      setPasos(registrados);
      irA(0);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  // Si cambia el mensaje o el clasificador, el recorrido anterior ya no corresponde.
  function cambiar(nuevoTexto, nuevoClasificador) {
    setTexto(nuevoTexto);
    setClasificador(nuevoClasificador);
    setPasos(null);
    setPaso(-1);
  }

  function irA(indice) {
    setPaso(indice);
    setElegida(indice);
  }

  const visto = (i) => pasos && i <= paso;
  const pieza = PIEZAS[elegida];
  const registro = visto(elegida) ? pasos[elegida] : null;

  return (
    <>
      <h1 tabIndex={-1}>Paso a paso</h1>
      <ComoFunciona>
        Envía un ticket y avanza tú mismo por los 4 componentes con «Siguiente paso». Toca cualquier componente
        del mapa para ver qué hace, con ejemplos. Aquí no se guarda nada (<code>POST /recorrido</code>).
      </ComoFunciona>

      <form className="tarjeta formulario" onSubmit={enviar}>
        <label htmlFor="texto-recorrido">1. Escribe un mensaje o elige un ejemplo</label>
        <textarea id="texto-recorrido" rows={3} maxLength={5000} value={texto} onChange={(e) => cambiar(e.target.value, clasificador)} />
        <div className="chips">
          {EJEMPLOS.map((ej) => (
            <span className="ayuda" key={ej.nombre}>
              <button type="button" aria-pressed={texto === ej.texto} onClick={() => cambiar(ej.texto, "simulado")}>{ej.nombre}</button>
              <span className="globo" role="tooltip">{ej.camino}</span>
            </span>
          ))}
        </div>
        <p className="pista">2. ¿Cómo se comporta el clasificador?</p>
        <div className="pestanas" role="group" aria-label="Clasificador">
          {CLASIFICADORES.map(([clave, nombre, ayuda]) => (
            <span className="ayuda" key={clave}>
              <button type="button" aria-pressed={clasificador === clave} onClick={() => cambiar(texto, clave)}>{nombre}</button>
              <span className="globo" role="tooltip">{ayuda}</span>
            </span>
          ))}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="principal" disabled={cargando}>{cargando ? "Enviando…" : "3. Enviar ticket"}</button>
      </form>

      <section className="tarjeta" aria-label="Mapa del recorrido">
        <ol className="mapa">
          {PIEZAS.map((p, i) => {
            const estado = visto(i) ? pasos[i].estado : "pendiente";
            return (
              <li key={p.clave}>
                <button type="button" className={`nodo ${estado} ${elegida === i ? "elegido" : ""} ${pasos && i === paso ? "actual" : ""}`}
                  aria-pressed={elegida === i} onClick={() => setElegida(i)}>
                  <span className="paso-numero">{i + 1}</span>
                  <strong>{p.nombre}</strong>
                  <small>{p.pregunta}</small>
                  {visto(i) && <span className="nodo-estado"><Icono nombre={ESTADO[estado][0]} />{ESTADO[estado][1]}</span>}
                </button>
              </li>
            );
          })}
        </ol>

        {pasos && (
          <div className="controles">
            <button type="button" className="secundario" disabled={paso <= 0} onClick={() => irA(paso - 1)}>← Anterior</button>
            <span className="pista" role="status">Paso {paso + 1} de {PIEZAS.length}</span>
            <button type="button" className="principal" disabled={paso >= PIEZAS.length - 1} onClick={() => irA(paso + 1)}>Siguiente paso →</button>
            <button type="button" className="enlace" disabled={paso >= PIEZAS.length - 1} onClick={() => irA(PIEZAS.length - 1)}>Ver todo</button>
          </div>
        )}

        <div className="panel-pieza">
          <div className="panel-columna">
            <h2>{pieza.nombre}</h2>
            <p>{pieza.que}</p>
            <p className="pista"><code>{pieza.archivo}</code> · <code>{pieza.codigo}</code></p>
            <h3>Ejemplos breves</h3>
            <ul className="ejemplos">
              {pieza.ejemplos.map(([entrada, salida]) => <li key={entrada}><code>{entrada}</code><span>→ {salida}</span></li>)}
            </ul>
          </div>
          <div className="panel-columna en-este">
            <h3>Con tu ticket</h3>
            {!pasos && <p className="pista">Envía un ticket para ver qué hace este componente con él.</p>}
            {pasos && !registro && <p className="pista">Todavía no llegas a este paso. Usa «Siguiente paso».</p>}
            {registro && <LoQuePaso registro={registro} />}
          </div>
        </div>
      </section>
    </>
  );
}

function LoQuePaso({ registro }) {
  const [regla, setRegla] = useState(null);
  return (
    <>
      <p className={registro.estado === "alerta" ? "alerta-texto" : ""}>{registro.detalle}</p>
      {registro.respuesta !== undefined && <pre className="codigo">{JSON.stringify(registro.respuesta, null, 2)}</pre>}
      {registro.puntos && (
        <>
          <p className="pista">Toca una regla para ver un ejemplo que pasa y uno que falla:</p>
          <ul className="puntos">
            {registro.puntos.map((p) => (
              <li key={p.punto}>
                <button type="button" className={p.ok ? "ok" : "alerta"} aria-expanded={regla === p.punto}
                  onClick={() => setRegla(regla === p.punto ? null : p.punto)}>
                  <Icono nombre={p.ok ? "bien" : "cerrar"} /><span>{p.punto}{!p.ok && <span className="pista"> — {p.detalle}</span>}</span>
                </button>
                {regla === p.punto && (
                  <p className="regla-ejemplo">Pasa: <code>{REGLAS[p.punto][0]}</code> · Falla: <code>{REGLAS[p.punto][1]}</code></p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {registro.resultado && (
        <>
          <Etiquetas ticket={registro.resultado} />
          <pre className="codigo">{JSON.stringify(registro.resultado, null, 2)}</pre>
        </>
      )}
    </>
  );
}
