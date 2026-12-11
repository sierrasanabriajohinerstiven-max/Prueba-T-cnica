import Bandeja from "../components/Bandeja.jsx";
import EnClase from "../components/EnClase.jsx";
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
      <h1 tabIndex={-1}>Historial</h1>
      <EnClase>
        Es la <strong>libreta del restaurante</strong>: todo lo que se clasificó en la página 3 quedó anotado en la
        base de datos (SQLite). Abre cualquier ticket para ver su motivo.
      </EnClase>
      <dl className="cifras">
        {cifras.map(([nombre, total]) => <div className="tarjeta" key={nombre}><dt>{nombre}</dt><dd>{total}</dd></div>)}
      </dl>
      <p className="pista">
        Por área: {Object.entries(CATEGORIAS).map(([clave, { nombre }]) => `${nombre} ${tickets.filter((t) => t.categoria === clave).length}`).join(" · ")}
      </p>
      <Bandeja tickets={tickets} onAbrir={onAbrir} vacio="Todavía no hay tickets. Clasifica algunos en la página 3." />
    </>
  );
}
