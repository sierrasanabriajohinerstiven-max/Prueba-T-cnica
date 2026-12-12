import { useState } from "react";
import { CATEGORIAS, descargarJson } from "../datos.js";
import Etiquetas from "./Etiquetas.jsx";

const sinTildes = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default function Bandeja({ tickets, vacio, onAbrir }) {
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("");
  const [prioridad, setPrioridad] = useState("");

  const visibles = tickets.filter((t) =>
    (!categoria || t.categoria === categoria) && (!prioridad || t.prioridad === prioridad) &&
    sinTildes(`${t.id} ${t.texto}`).includes(sinTildes(busqueda.trim())));

  return (
    <>
      <div className="filtros">
        <input type="search" aria-label="Buscar tickets" placeholder="Buscar por texto o ID" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        <select aria-label="Área" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          <option value="">Todas las áreas</option>
          {Object.entries(CATEGORIAS).map(([clave, { nombre }]) => <option key={clave} value={clave}>{nombre}</option>)}
        </select>
        <select aria-label="Prioridad" value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
          <option value="">Toda prioridad</option>
          <option value="alta">Alta</option>
          <option value="normal">Normal</option>
        </select>
        <button type="button" className="secundario" disabled={!visibles.length} onClick={() => descargarJson(visibles, "tickets.json")}>Exportar</button>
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
        <p className="tarjeta centrado">{tickets.length ? "Ningún ticket coincide con los filtros." : vacio}</p>
      )}
    </>
  );
}
