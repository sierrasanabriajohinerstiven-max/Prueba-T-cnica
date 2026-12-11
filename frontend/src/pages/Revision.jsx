import Bandeja from "../components/Bandeja.jsx";

export default function Revision({ tickets, onAbrir }) {
  return (
    <>
      <header className="encabezado">
        <h1 tabIndex={-1}>Revisión humana</h1>
        <p className="pista">Tickets vacíos, ambiguos o con una respuesta rechazada por el validador. Abre uno para asignar área y prioridad.</p>
      </header>
      <Bandeja tickets={tickets.filter((t) => t.revision)} onAbrir={onAbrir} vacio="No hay tickets pendientes de revisión." />
    </>
  );
}
