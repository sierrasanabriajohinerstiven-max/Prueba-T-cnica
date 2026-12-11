import { useState } from "react";
import { CATEGORIAS, descargarJson } from "../datos.js";
import Etiquetas from "./Etiquetas.jsx";

const sinTildes = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default function Bandeja({ tickets, onAbrir }) {
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("");
  const [estado, setEstado] = useState("todos");

  const visibles = tickets.filter((t) =>
    (!categoria || t.categoria === categoria) &&
    (estado === "todos" || (estado === "revision" ? t.revision : t.prioridad === "alta")) &&
    sinTildes(`${t.id} ${t.texto} ${t.motivo}`).includes(sinTildes(busqueda.trim())));

  const estados = [
    ["todos", "Todos", tickets.length],
    ["revision", "Por revisar", tickets.filter((t) => t.revision).length],
    ["alta", "Prioridad alta", tickets.filter((t) => t.prioridad === "alta").length],
  ];

  return (
    <section className="bandeja" aria-labelledby="titulo-bandeja">
      <div className="fila">
        <div>
          <h2 id="titulo-bandeja">Bandeja de tickets</h2>
          <p className="pista">Toca un área para filtrar o un ticket para abrirlo. Se muestran los últimos 200.</p>
        </div>
        <button type="button" className="secundario" disabled={!visibles.length} onClick={() => descargarJson(visibles, "tickets.json")}>Exportar lista</button>
      </div>

      <div className="areas">
        {Object.entries(CATEGORIAS).map(([clave, { nombre, icono }]) => {
          const total = tickets.filter((t) => t.categoria === clave).length;
          return (
            <button type="button" key={clave} className={`area ${clave}`} aria-pressed={categoria === clave}
              onClick={() => setCategoria(categoria === clave ? "" : clave)}>
              <span className="area-icono" aria-hidden="true">{icono}</span>
              <span><strong>{total}</strong> {nombre}</span>
              <span className="barra" aria-hidden="true"><span style={{ scale: `${tickets.length ? total / tickets.length : 0} 1` }} /></span>
            </button>
          );
        })}
      </div>

      <div className="filtros">
        <input type="search" aria-label="Buscar tickets" placeholder="Buscar por texto o ID" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        <div className="pestanas" role="group" aria-label="Estado">
          {estados.map(([clave, nombre, total]) => (
            <button type="button" key={clave} aria-pressed={estado === clave} onClick={() => setEstado(clave)}>{nombre} <b>{total}</b></button>
          ))}
        </div>
      </div>

      {visibles.length ? (
        <ul className="tickets">
          {visibles.map((t) => (
            <li key={t.registro}>
              <button type="button" className={`ticket ${t.revision ? "pendiente" : ""}`} onClick={() => onAbrir(t)}>
                <span className="ticket-id">{t.id}</span>
                <span className="ticket-texto">{t.texto.trim() || "(mensaje vacío)"}</span>
                <Etiquetas ticket={t} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="sin-tickets">{tickets.length ? "Ningún ticket coincide con los filtros." : "Todavía no hay tickets. Clasifica el primero arriba."}</p>
      )}
    </section>
  );
}
