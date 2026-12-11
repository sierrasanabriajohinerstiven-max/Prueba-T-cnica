import { CATEGORIAS } from "../datos.js";
import Icono from "./Icono.jsx";

export default function Etiquetas({ ticket }) {
  const { nombre, icono } = CATEGORIAS[ticket.categoria];
  return (
    <span className="etiquetas">
      <span className="etiqueta"><Icono nombre={icono} />{nombre}</span>
      {ticket.prioridad === "alta" && <span className="etiqueta fuerte"><Icono nombre="alerta" />Prioridad alta</span>}
      {ticket.revision && <span className="etiqueta borde"><Icono nombre="revision" />Por revisar</span>}
    </span>
  );
}
