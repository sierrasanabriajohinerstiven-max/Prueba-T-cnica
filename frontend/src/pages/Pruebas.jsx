import { useState } from "react";
import { clasificar } from "../api.js";
import Formulario from "../components/Formulario.jsx";
import Icono from "../components/Icono.jsx";
import Resultado from "../components/Resultado.jsx";
import { CASOS_RETO, CATEGORIAS, TICKETS_RETO } from "../datos.js";

const describir = (r) => `${CATEGORIAS[r.categoria].nombre}, ${r.prioridad}${r.revision ? ", por revisar" : ""}`;
const coincide = (a, b) => ["categoria", "prioridad", "revision"].every((c) => a[c] === b[c]);

export default function Pruebas({ onError }) {
  const [vista, setVista] = useState("escribir");
  const [lote, setLote] = useState(null);
  const [casos, setCasos] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function probar(entrada, alTerminar) {
    onError("");
    setCargando(true);
    try {
      alTerminar(await clasificar(entrada, false));
    } catch (e) {
      onError(e.message);
    } finally {
      setCargando(false);
    }
  }

  const enviar = (entrada) => probar(entrada, (resultados) =>
    setLote({ numero: Date.now(), items: resultados.map((resultado, i) => ({ texto: entrada[i].texto, resultado })) }));
  const aprobados = casos?.filter((r, i) => coincide(r, CASOS_RETO[i].esperado)).length;

  return (
    <>
      <h1 tabIndex={-1}>Pruebas</h1>
      <p className="pista">Lo que pruebes aquí no se guarda en la bandeja.</p>
      <div className="pestanas" role="group" aria-label="Tipo de prueba">
        <button type="button" aria-pressed={vista === "escribir"} onClick={() => setVista("escribir")}>Escribir tickets</button>
        <button type="button" aria-pressed={vista === "casos"} onClick={() => setVista("casos")}>Casos del reto</button>
      </div>

      {vista === "escribir" ? (
        <div className="mesa">
          <Formulario cargando={cargando} onEnviar={enviar} onError={onError} />
          <Resultado lote={lote} />
        </div>
      ) : (
        <section className="tarjeta">
          <div className="fila">
            <h2 role="status">{casos ? `${aprobados} de ${casos.length} casos correctos` : "Compara lo esperado con lo obtenido"}</h2>
            <button type="button" className="principal" disabled={cargando} onClick={() => probar(TICKETS_RETO, setCasos)}>{cargando ? "Probando…" : "Ejecutar pruebas"}</button>
          </div>
          <div className="tabla" tabIndex={0} role="region" aria-label="Casos del reto">
            <table>
              <thead><tr><th>Ticket</th><th>Mensaje</th><th>Esperado</th><th>Obtenido</th><th>Estado</th></tr></thead>
              <tbody>
                {CASOS_RETO.map((c, i) => {
                  const bien = casos && coincide(casos[i], c.esperado);
                  return (
                    <tr key={c.id}>
                      <th scope="row">{c.id}</th>
                      <td>{c.texto.trim() || "(mensaje vacío)"}</td>
                      <td>{describir(c.esperado)}</td>
                      <td>{casos ? describir(casos[i]) : "—"}</td>
                      <td>{casos ? <span className={`etiqueta ${bien ? "" : "fuerte"}`}><Icono nombre={bien ? "bien" : "alerta"} />{bien ? "Correcto" : "Diferente"}</span> : "Pendiente"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
