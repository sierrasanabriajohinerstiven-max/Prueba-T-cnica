import Bandeja from "../components/Bandeja.jsx";
import ComoFunciona from "../components/ComoFunciona.jsx";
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
      <ComoFunciona>
        Todas las clasificaciones guardadas en la base de datos (SQLite por defecto) con un resumen.
        Abre un ticket para ver su motivo.
      </ComoFunciona>
      <dl className="cifras">
        {cifras.map(([nombre, total]) => <div className="tarjeta" key={nombre}><dt>{nombre}</dt><dd>{total}</dd></div>)}
      </dl>
      <p className="pista">
        Por área: {Object.entries(CATEGORIAS).map(([clave, { nombre }]) => `${nombre} ${tickets.filter((t) => t.categoria === clave).length}`).join(" · ")}
      </p>
      <Bandeja tickets={tickets} onAbrir={onAbrir} vacio="Todavía no hay tickets. Clasifica algunos en «Clasificar tickets»." />
    </>
  );
}
