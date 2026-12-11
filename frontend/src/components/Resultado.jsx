import { useEffect, useRef } from "react";
import { descargarJson } from "../datos.js";
import Etiquetas from "./Etiquetas.jsx";
import Icono from "./Icono.jsx";

function pasos({ texto, resultado }) {
  const vacio = !texto?.trim();
  const fallo = resultado.motivo.startsWith("Fallo del clasificador");
  const destino = resultado.revision ? ["Destino", "Una persona", "alerta"] : ["Destino", "Área asignada", "bien"];
  if (vacio) {
    return [["Mensaje", "Está vacío", "alerta"], ["Clasificador", "No se usó", "omitido"], ["Validador", "No se usó", "omitido"], destino];
  }
  return [
    ["Mensaje", "Recibido", "bien"],
    ["Clasificador", "Ejecutado", "bien"],
    ["Validador", fallo ? "No aprobó la respuesta" : "Aprobó la respuesta", fallo ? "alerta" : "bien"],
    destino,
  ];
}

export default function Resultado({ lote }) {
  const seccion = useRef(null);

  // En el celular el resultado queda debajo del formulario: se lleva a la vista.
  useEffect(() => {
    if (lote) seccion.current.scrollIntoView({ block: "nearest" });
  }, [lote]);

  if (!lote) {
    return (
      <section className="tarjeta resultado vacia">
        <span className="icono-grande"><Icono nombre="enviar" /></span>
        <h2>Aquí verás el resultado</h2>
        <p>Escribe un mensaje o elige un ejemplo y presiona Clasificar.</p>
      </section>
    );
  }

  const { items, numero } = lote;
  const enRevision = items.filter((i) => i.resultado.revision).length;
  return (
    <section className="tarjeta resultado" ref={seccion} key={numero}>
      <div className="fila">
        <h2 role="status">{items.length === 1 ? "Resultado" : `${items.length} tickets clasificados`}</h2>
        <button type="button" className="enlace" onClick={() => descargarJson(items.map((i) => i.resultado), "resultado.json")}>Descargar JSON</button>
      </div>

      {items.length === 1 ? (
        <>
          <Etiquetas ticket={items[0].resultado} />
          <p className="motivo">{items[0].resultado.motivo}</p>
          <h3>Cómo se decidió</h3>
          <ol className="pasos">
            {pasos(items[0]).map(([nombre, detalle, estado], i) => (
              <li key={nombre} className={estado} style={{ "--i": i }}><span className="paso-marca"><Icono nombre={estado === "bien" ? "bien" : estado === "alerta" ? "alerta" : "cerrar"} /></span><strong>{nombre}</strong><span>{detalle}</span></li>
            ))}
          </ol>
        </>
      ) : (
        <>
          <p>{enRevision === 0 ? "Ninguno necesita revisión humana." : `Necesitan revisión humana: ${enRevision}.`}</p>
          <ul className="lista-lote">
            {items.map(({ resultado }, i) => (
              <li key={i} style={{ "--i": Math.min(i, 10) }}><strong>{resultado.id}</strong><Etiquetas ticket={resultado} /></li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
