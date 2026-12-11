import Bandeja from "../components/Bandeja.jsx";

export default function Tickets({ tickets, soloRevision, onAbrir }) {
  return (
    <>
      <h1 tabIndex={-1}>{soloRevision ? "Por revisar" : "Todos los tickets"}</h1>
      <p className="pista">{soloRevision ? "El sistema no está seguro de estos tickets. Ábrelos y decide a qué área van." : "Los últimos 200 tickets. Abre uno para ver el detalle."}</p>
      <Bandeja key={String(soloRevision)} tickets={soloRevision ? tickets.filter((t) => t.revision) : tickets}
        vacio={soloRevision ? "No hay tickets por revisar." : "Todavía no hay tickets."} onAbrir={onAbrir} />
    </>
  );
}
