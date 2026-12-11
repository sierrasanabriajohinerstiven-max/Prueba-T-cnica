import { useState } from "react";
import { verRecorrido } from "../api.js";
import ComoFunciona from "../components/ComoFunciona.jsx";
import Etiquetas from "../components/Etiquetas.jsx";
import Icono from "../components/Icono.jsx";

// Las 4 piezas del backend, en el orden en que se ejecutan (backend/app/procesador.py).
const PIEZAS = {
  vacio: { nombre: "Revisión de vacío", archivo: "procesador.py", pregunta: "¿Hay texto?" },
  clasificador: { nombre: "Clasificador", archivo: "clasificadores.py", pregunta: "¿Qué categoría y qué prioridad?" },
  validador: { nombre: "Validador", archivo: "validador.py", pregunta: "¿La respuesta del clasificador está bien escrita?" },
  resultado: { nombre: "Resultado", archivo: "procesador.py", pregunta: "¿A dónde va el ticket?" },
};

const ESTADO = { ok: ["bien", "Pasó"], alerta: ["alerta", "Alerta"], omitido: ["cerrar", "No se usó"] };

// Cada ejemplo muestra un camino distinto por las piezas.
const EJEMPLOS = [
  { nombre: "Claro y urgente", texto: "El sistema de ventas se cierra al confirmar cualquier pedido. Tenemos todas las cajas paradas y no hay otra forma de registrar pedidos." },
  { nombre: "Ambiguo", texto: "Desde el cambio de ayer me sale un aviso y no me deja avanzar. ¿Me ayudan?" },
  { nombre: "Vacío", texto: "   " },
  { nombre: "Respuesta real del chat", texto: "Desde esta mañana la impresora de facturas no imprime y no podemos entregar ninguna factura a los clientes. No tenemos otra impresora." },
  { nombre: "Respuesta inválida", texto: "No me carga la página de reportes desde el lunes." },
];

const CLASIFICADORES = [
  ["simulado", "Simulado (el normal)"],
  ["roto_invalida", "Roto: responde mal"],
  ["roto_error", "Roto: no responde"],
];

export default function PasoAPaso() {
  const [texto, setTexto] = useState(EJEMPLOS[0].texto);
  const [clasificador, setClasificador] = useState("simulado");
  const [recorrido, setRecorrido] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function ver(e) {
    e.preventDefault();
    setCargando(true);
    setError("");
    try {
      setRecorrido({ ...(await verRecorrido(texto, clasificador)), numero: Date.now() });
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <h1 tabIndex={-1}>Paso a paso</h1>
      <ComoFunciona>
        Cada ticket pasa por 4 componentes: ① revisión de texto vacío → ② el <strong>clasificador</strong> propone
        categoría y prioridad → ③ el <strong>validador</strong> comprueba que esa propuesta cumpla el contrato → ④ el ticket
        va a su área o a <strong>revisión humana</strong>. Aquí se ve lo que registró cada componente
        (<code>POST /recorrido</code>). No se guarda nada.
      </ComoFunciona>

      <div className="mesa">
        <form className="tarjeta formulario" onSubmit={ver}>
          <label htmlFor="texto-recorrido">Mensaje del ticket</label>
          <textarea id="texto-recorrido" rows={5} maxLength={5000} value={texto} onChange={(e) => setTexto(e.target.value)} />
          <p className="pista">Ejemplos (cada uno sigue un camino distinto):</p>
          <div className="chips">
            {EJEMPLOS.map((ej) => (
              <button type="button" key={ej.nombre} onClick={() => { setTexto(ej.texto); setClasificador("simulado"); }}>{ej.nombre}</button>
            ))}
          </div>
          <p className="pista">¿Qué clasificador usar?</p>
          <div className="pestanas" role="group" aria-label="Clasificador">
            {CLASIFICADORES.map(([clave, nombre]) => (
              <button type="button" key={clave} aria-pressed={clasificador === clave} onClick={() => setClasificador(clave)}>{nombre}</button>
            ))}
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="principal" disabled={cargando}>{cargando ? "Procesando…" : "Ver el recorrido"}</button>
        </form>

        {recorrido ? <Recorrido key={recorrido.numero} pasos={recorrido.pasos} /> : (
          <section className="tarjeta resultado vacia">
            <span className="icono-grande"><Icono nombre="enviar" /></span>
            <h2>Aquí verás cada movimiento</h2>
            <p>Elige un ejemplo y presiona «Ver el recorrido».</p>
          </section>
        )}
      </div>
    </>
  );
}

function Recorrido({ pasos }) {
  return (
    <ol className="recorrido" aria-label="Recorrido del ticket">
      {pasos.map((paso, i) => {
        const pieza = PIEZAS[paso.pieza];
        const [icono, etiqueta] = ESTADO[paso.estado];
        return (
          <li key={paso.pieza} className={`tarjeta paso ${paso.estado}`} style={{ "--i": i }}>
            <div className="fila">
              <span className="paso-titulo"><span className="paso-numero">{i + 1}</span><strong>{pieza.nombre}</strong></span>
              <span className={`etiqueta ${paso.estado === "alerta" ? "fuerte" : ""}`}><Icono nombre={icono} />{etiqueta}</span>
            </div>
            <p className="pista"><code>{pieza.archivo}</code> · {pieza.pregunta}</p>
            <p>{paso.detalle}</p>

            {paso.respuesta !== undefined && (
              <pre className="codigo">{JSON.stringify(paso.respuesta, null, 2)}</pre>
            )}
            {paso.puntos && (
              <ul className="puntos">
                {paso.puntos.map((p) => (
                  <li key={p.punto} className={p.ok ? "ok" : "alerta"}>
                    <Icono nombre={p.ok ? "bien" : "cerrar"} /><span>{p.punto}{!p.ok && <span className="pista"> — {p.detalle}</span>}</span>
                  </li>
                ))}
              </ul>
            )}
            {paso.resultado && (
              <>
                <Etiquetas ticket={paso.resultado} />
                <pre className="codigo">{JSON.stringify(paso.resultado, null, 2)}</pre>
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}
