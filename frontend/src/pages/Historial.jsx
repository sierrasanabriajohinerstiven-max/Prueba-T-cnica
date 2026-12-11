import Bandeja from "../components/Bandeja.jsx";
import { CATEGORIAS } from "../datos.js";

export default function Historial({ tickets, onAbrir }) {
  const revision = tickets.filter((t) => t.revision).length;
  const cifras = [
    ["Guardados", tickets.length],
    ["En revisión humana", revision],
    ["Con área definida", tickets.length - revision],
    ["Prioridad alta", tickets.filter((t) => t.prioridad === "alta").length],
  ];
  return (
    <>
      <header className="encabezado">
        <h1 tabIndex={-1}>Historial</h1>
        <p className="pista">Todas las clasificaciones guardadas. Abre un ticket para ver el detalle.</p>
      </header>
      <dl className="cifras">
        {cifras.map(([nombre, total]) => <div className="tarjeta" key={nombre}><dt>{nombre}</dt><dd>{total}</dd></div>)}
      </dl>
      <p className="pista">
        Por área: {Object.entries(CATEGORIAS).map(([clave, { nombre }]) => `${nombre} ${tickets.filter((t) => t.categoria === clave).length}`).join(" · ")}
      </p>
      <Bandeja tickets={tickets} onAbrir={onAbrir} vacio="Todavía no hay tickets clasificados." />
    </>
  );
}
