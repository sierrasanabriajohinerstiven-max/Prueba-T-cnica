import { useState } from "react";
import { EJEMPLOS, TICKETS_RETO, leerTickets, nuevoId } from "../datos.js";

export default function Formulario({ cargando, onEnviar, onError }) {
  const [modo, setModo] = useState("lote");
  const [texto, setTexto] = useState("");
  const [json, setJson] = useState("");
  const [arrastrando, setArrastrando] = useState(false);

  function enviar(e) {
    e.preventDefault();
    if (cargando) return;
    if (modo === "mensaje") {
      onEnviar([{ id: nuevoId("M-"), texto }]);
      return;
    }
    try {
      onEnviar(leerTickets(json));
    } catch (error) {
      onError(error.message);
    }
  }

  async function cargarArchivo(archivo) {
    if (!archivo) return;
    const contenido = await archivo.text();
    setJson(contenido);
    try {
      leerTickets(contenido);
      onError("");
    } catch (error) {
      onError(error.message);
    }
  }

  return (
    <form className="tarjeta formulario" onSubmit={enviar}>
      <div className="pestanas" role="group" aria-label="Forma de envío">
        <button type="button" aria-pressed={modo === "lote"} onClick={() => setModo("lote")}>Archivo JSON</button>
        <button type="button" aria-pressed={modo === "mensaje"} onClick={() => setModo("mensaje")}>Un mensaje</button>
      </div>

      {modo === "mensaje" ? (
        <>
          <label htmlFor="texto">Mensaje del cliente</label>
          <textarea id="texto" rows={5} value={texto} placeholder="Ej.: No puedo iniciar sesión desde esta mañana…"
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key === "Enter" && enviar(e)} />
          <div className="chips" aria-label="Ejemplos">
            {EJEMPLOS.map((ej) => (
              <span className="ayuda" key={ej.nombre}>
                <button type="button" onClick={() => setTexto(ej.texto)}>{ej.nombre}</button>
                <span className="globo" role="tooltip">«{ej.texto}»</span>
              </span>
            ))}
          </div>
        </>
      ) : (
        <>
          <label className={`soltar ${arrastrando ? "activo" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={(e) => { e.preventDefault(); setArrastrando(false); cargarArchivo(e.dataTransfer.files[0]); }}>
            <strong>Arrastra tickets.json</strong> o haz clic para elegirlo
            <input type="file" accept=".json,application/json" onChange={(e) => { cargarArchivo(e.target.files[0]); e.target.value = ""; }} />
          </label>
          <div className="fila">
            <label htmlFor="json">Contenido: lista de tickets con <code>id</code> y <code>texto</code></label>
            <span className="ayuda">
              <button type="button" className="enlace" onClick={() => { setJson(JSON.stringify(TICKETS_RETO, null, 2)); onError(""); }}>Usar data/tickets.json</button>
              <span className="globo" role="tooltip">Carga los 6 tickets de ejemplo. Ej.: {"{"}"id": "T01", "texto": "No puedo iniciar sesión…"{"}"}</span>
            </span>
          </div>
          <textarea id="json" className="codigo" rows={8} value={json} spellCheck="false"
            placeholder='[{ "id": "T01", "texto": "…" }]' onChange={(e) => setJson(e.target.value)} />
        </>
      )}
      <button className="principal" disabled={cargando || (modo === "lote" && !json.trim())}>
        {cargando ? "Clasificando…" : "Clasificar"}
      </button>
    </form>
  );
}
