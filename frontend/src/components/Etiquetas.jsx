import { CATEGORIAS } from "../datos.js";

export default function Etiquetas({ ticket }) {
  const { nombre, icono } = CATEGORIAS[ticket.categoria];
  return (
    <span className="etiquetas">
      <span className={`etiqueta ${ticket.categoria}`}><span aria-hidden="true">{icono}</span> {nombre}</span>
      <span className={`etiqueta prioridad-${ticket.prioridad}`}>Prioridad {ticket.prioridad}</span>
      {ticket.revision && <span className="etiqueta revision">Revisión humana</span>}
    </span>
  );
}
