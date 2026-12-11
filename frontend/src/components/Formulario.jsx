import { useState } from "react";
import { EJEMPLOS, TICKETS_RETO, leerTickets } from "../datos.js";

export default function Formulario({ cargando, onEnviar, onError }) {
  const [modo, setModo] = useState("mensaje");
  const [texto, setTexto] = useState("");
  const [json, setJson] = useState("");
  const [arrastrando, setArrastrando] = useState(false);

  function enviar(e) {
    e.preventDefault();
    if (cargando) return;
    if (modo === "mensaje") {
      onEnviar([{ id: `WEB-${Date.now().toString(36).slice(-5).toUpperCase()}`, texto }]);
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
        <button type="button" aria-pressed={modo === "mensaje"} onClick={() => setModo("mensaje")}>Un mensaje</button>
        <button type="button" aria-pressed={modo === "lote"} onClick={() => setModo("lote")}>Varios tickets</button>
      </div>

      {modo === "mensaje" ? (
        <>
          <label htmlFor="texto">¿Qué problema reporta el cliente?</label>
          <textarea id="texto" rows={5} value={texto} placeholder="Ej.: No puedo iniciar sesión desde esta mañana…"
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key === "Enter" && enviar(e)} />
          <p className="pista">O prueba con un ejemplo:</p>
          <div className="chips">
            {EJEMPLOS.map((ej) => (
              <button type="button" key={ej.nombre} onClick={() => setTexto(ej.texto)}>{ej.nombre}</button>
            ))}
          </div>
        </>
      ) : (
        <>
          <label className={`soltar ${arrastrando ? "activo" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={(e) => { e.preventDefault(); setArrastrando(false); cargarArchivo(e.dataTransfer.files[0]); }}>
            <strong>Arrastra un archivo JSON</strong> o haz clic para elegirlo
            <input type="file" accept=".json,application/json" onChange={(e) => { cargarArchivo(e.target.files[0]); e.target.value = ""; }} />
          </label>
          <div className="chips">
            <button type="button" onClick={() => { setJson(JSON.stringify(TICKETS_RETO, null, 2)); onError(""); }}>Cargar los 6 tickets del reto</button>
          </div>
          <label htmlFor="json">Contenido</label>
          <textarea id="json" className="codigo" rows={6} value={json} spellCheck="false"
            placeholder='[{ "id": "T01", "texto": "…" }]' onChange={(e) => setJson(e.target.value)} />
        </>
      )}
      <button className="principal" disabled={cargando || (modo === "lote" && !json.trim())}>
        {cargando ? "Clasificando…" : "Clasificar"}
      </button>
    </form>
  );
}
