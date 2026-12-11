import { useEffect, useRef } from "react";
import { descargarJson } from "../datos.js";
import Etiquetas from "./Etiquetas.jsx";
import Icono from "./Icono.jsx";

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
          <a href="#/paso-a-paso">Ver qué hizo cada pieza, paso a paso →</a>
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
