import Bandeja from "../components/Bandeja.jsx";
import ComoFunciona from "../components/ComoFunciona.jsx";

export default function Revision({ tickets, onAbrir }) {
  return (
    <>
      <h1 tabIndex={-1}>Revisión humana</h1>
      <ComoFunciona>
        Tickets con <code>revision: true</code>: vacíos, ambiguos o con una respuesta que el validador rechazó.
        El sistema no adivina; una persona elige el área y la prioridad (<code>PATCH /historial/&#123;registro&#125;</code>),
        y esa decisión se valida contra los mismos valores permitidos de <code>esquema.py</code>.
      </ComoFunciona>
      <Bandeja tickets={tickets.filter((t) => t.revision)} onAbrir={onAbrir}
        vacio="No hay tickets por revisar. Clasifica un mensaje ambiguo en «Clasificar tickets»." />
    </>
  );
}
