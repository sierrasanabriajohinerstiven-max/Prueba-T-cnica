import { CATEGORIAS, PREFIJO_CLIENTE, fecha } from "../datos.js";

export default function MisTickets({ tickets }) {
  const mios = tickets.filter((t) => t.id.startsWith(PREFIJO_CLIENTE));
  return (
    <>
      <h1 tabIndex={-1}>Mis tickets</h1>
      {mios.length ? (
        <ul className="tickets">
          {mios.map((t) => (
            <li key={t.registro} className={`tarjeta mio ${t.revision ? "pendiente" : ""}`}>
              <div className="fila"><strong>{t.id}</strong><span className="pista">{fecha(t.creado)}</span></div>
              <p>{t.texto}</p>
              <p className="estado">{t.revision ? "En revisión por una persona" : `Asignado a ${CATEGORIAS[t.categoria].nombre}`}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="tarjeta centrado">Aún no tienes tickets. <a href="#/crear">Crea el primero</a></p>
      )}
    </>
  );
}
