import { useEffect, useRef } from "react";
import { descargarJson } from "../datos.js";
import Etiquetas from "./Etiquetas.jsx";

// Muestra la salida en el mismo orden de la entrada, como tabla y como el JSON que devuelve la API.
export default function Resultado({ lote }) {
  const seccion = useRef(null);

  useEffect(() => {
    if (lote) seccion.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [lote]);

  if (!lote) return null;

  const { items, numero } = lote;
  const salida = items.map((i) => i.resultado);
  const enRevision = salida.filter((r) => r.revision).length;
  return (
    <section className="tarjeta resultado" ref={seccion} key={numero}>
      <div className="fila">
        <div>
          <h2 role="status">{items.length === 1 ? "Resultado" : `${items.length} tickets clasificados`}</h2>
          <p className="pista">{enRevision === 0 ? "Ninguno requiere revisión humana." : `${enRevision} requieren revisión humana.`}</p>
        </div>
        <button type="button" className="secundario" onClick={() => descargarJson(salida, "resultado.json")}>Descargar JSON</button>
      </div>

      <div className="tabla">
        <table>
          <thead><tr><th>ID</th><th>Mensaje</th><th>Clasificación</th><th>Motivo</th></tr></thead>
          <tbody>
            {items.map(({ texto, resultado }, i) => (
              <tr key={i}>
                <th scope="row">{resultado.id}</th>
                <td className="celda-texto">{texto?.trim() || <span className="pista">(mensaje vacío)</span>}</td>
                <td><Etiquetas ticket={resultado} /></td>
                <td>{resultado.motivo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <details>
        <summary>Ver salida JSON</summary>
        <pre className="codigo salida">{JSON.stringify(salida, null, 2)}</pre>
      </details>
    </section>
  );
}
