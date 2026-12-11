import { useEffect, useRef, useState } from "react";
import { CATEGORIAS } from "../datos.js";
import Etiquetas from "./Etiquetas.jsx";

// SQLite devuelve la fecha UTC sin zona horaria; se agrega para mostrar la hora local.
const fecha = (iso) =>
  new Date(/(Z|[+-]\d\d:\d\d)$/.test(iso) ? iso : `${iso}Z`).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });

export default function DetalleTicket({ ticket, onCerrar, onResolver }) {
  const dialogo = useRef(null);
  const [categoria, setCategoria] = useState(ticket.categoria);
  const [prioridad, setPrioridad] = useState(ticket.prioridad);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!dialogo.current.open) dialogo.current.showModal();
  }, []);

  // Cerrar al hacer clic afuera en navegadores sin soporte de closedby.
  function clicAfuera(e) {
    if ("closedBy" in HTMLDialogElement.prototype || e.target !== dialogo.current) return;
    const r = dialogo.current.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialogo.current.close();
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    setError("");
    try {
      await onResolver(ticket.registro, { categoria, prioridad });
      dialogo.current?.close();
    } catch (err) {
      setError(err.message);
      setGuardando(false);
    }
  }

  return (
    <dialog ref={dialogo} closedby="any" aria-labelledby="titulo-detalle" onClose={onCerrar} onClick={clicAfuera}>
      <div className="fila">
        <h2 id="titulo-detalle">Ticket {ticket.id}</h2>
        <button type="button" className="cerrar" aria-label="Cerrar" onClick={() => dialogo.current.close()}>✕</button>
      </div>
      <p className="pista">{fecha(ticket.creado)}</p>
      <Etiquetas ticket={ticket} />
      <blockquote>{ticket.texto.trim() || "(mensaje vacío)"}</blockquote>
      <p className="motivo">{ticket.motivo}</p>

      {ticket.revision && (
        <form className="decision" onSubmit={guardar}>
          <h3>Tu decisión</h3>
          <label>Área
            <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              {Object.entries(CATEGORIAS).map(([clave, { nombre }]) => <option key={clave} value={clave}>{nombre}</option>)}
            </select>
          </label>
          <label>Prioridad
            <select value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
              <option value="normal">Normal</option>
              <option value="alta">Alta</option>
            </select>
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="principal" disabled={guardando}>{guardando ? "Guardando…" : "Confirmar y asignar"}</button>
        </form>
      )}
    </dialog>
  );
}
