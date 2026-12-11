import Icono from "../components/Icono.jsx";
import { CATEGORIAS } from "../datos.js";

export default function Resumen({ tickets }) {
  const revision = tickets.filter((t) => t.revision).length;
  const cifras = [
    ["Tickets recibidos", tickets.length],
    ["Por revisar", revision],
    ["Con área definida", tickets.length - revision],
    ["Prioridad alta", tickets.filter((t) => t.prioridad === "alta").length],
  ];
  return (
    <>
      <h1 tabIndex={-1}>Resumen</h1>
      <p className="pista">Calculado con los últimos 200 tickets.</p>
      <dl className="cifras">
        {cifras.map(([nombre, total]) => <div className="tarjeta" key={nombre}><dt>{nombre}</dt><dd>{total}</dd></div>)}
      </dl>
      <section className="tarjeta">
        <h2>Tickets por área</h2>
        <ul className="barras">
          {Object.entries(CATEGORIAS).map(([clave, { nombre, icono }]) => {
            const total = tickets.filter((t) => t.categoria === clave).length;
            return (
              <li key={clave}>
                <span className="barra-nombre"><Icono nombre={icono} />{nombre}</span>
                <span className="barra" aria-hidden="true"><span style={{ scale: `${tickets.length ? total / tickets.length : 0} 1` }} /></span>
                <b>{total}</b>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
