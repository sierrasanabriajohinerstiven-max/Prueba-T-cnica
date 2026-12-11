import { useState } from "react";
import { clasificar } from "../api.js";
import EnClase from "../components/EnClase.jsx";
import Icono from "../components/Icono.jsx";
import { CASOS_RETO, CATEGORIAS, TICKETS_RETO } from "../datos.js";

const describir = (r) => `${CATEGORIAS[r.categoria].nombre}, ${r.prioridad}${r.revision ? ", revisión humana" : ""}`;
const coincide = (a, b) => ["categoria", "prioridad", "revision"].every((c) => a[c] === b[c]);

export default function CasosReto({ onError }) {
  const [casos, setCasos] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function probar() {
    onError("");
    setCargando(true);
    try {
      setCasos(await clasificar(TICKETS_RETO, false)); // false: no se guarda en la base de datos
    } catch (e) {
      onError(e.message);
    } finally {
      setCargando(false);
    }
  }

  const aprobados = casos?.filter((r, i) => coincide(r, CASOS_RETO[i].esperado)).length;

  return (
    <>
      <h1 tabIndex={-1}>Casos del reto</h1>
      <EnClase>
        Al principio armamos una tabla con lo que <em>debería</em> salir en cada ticket de <code>tickets.json</code>
        (T01 acceso y normal porque tiene alternativa, T04 ambiguo, T05 vacío…). Aquí se envían los 6 al backend
        y se compara lo esperado con lo obtenido. No se guarda nada.
      </EnClase>
      <section className="tarjeta">
        <div className="fila">
          <h2 role="status">{casos ? `${aprobados} de ${casos.length} casos correctos` : "Compara lo esperado con lo obtenido"}</h2>
          <button type="button" className="principal" disabled={cargando} onClick={probar}>{cargando ? "Probando…" : "Ejecutar los 6 casos"}</button>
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
    </>
  );
}
