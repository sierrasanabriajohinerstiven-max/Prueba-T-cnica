import { AYUDA_REVISION, CATEGORIAS, PRIORIDADES } from "../datos.js";
import Icono from "./Icono.jsx";

// Una etiqueta con su explicación y un ejemplo al pasar el mouse.
function Etiqueta({ clase = "", icono, texto, ayuda }) {
  return (
    <span className="ayuda" tabIndex={0}>
      <span className={`etiqueta ${clase}`}>{icono && <Icono nombre={icono} />}{texto}</span>
      <span className="globo" role="tooltip">{ayuda}</span>
    </span>
  );
}

export default function Etiquetas({ ticket }) {
  const categoria = CATEGORIAS[ticket.categoria];
  const prioridad = PRIORIDADES[ticket.prioridad];
  return (
    <span className="etiquetas">
      <Etiqueta icono={categoria.icono} texto={categoria.nombre} ayuda={categoria.ayuda} />
      <Etiqueta clase={ticket.prioridad === "alta" ? "fuerte" : ""} icono={ticket.prioridad === "alta" ? "alerta" : null}
        texto={`Prioridad ${prioridad.nombre.toLowerCase()}`} ayuda={prioridad.ayuda} />
      {ticket.revision && <Etiqueta clase="borde" icono="revision" texto="Revisión humana" ayuda={AYUDA_REVISION} />}
    </span>
  );
}
