import { useState } from "react";
import Icono from "../components/Icono.jsx";
import { CATEGORIAS } from "../datos.js";

export default function CrearTicket({ onCrear }) {
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [creado, setCreado] = useState(null);

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    const resultado = await onCrear(texto);
    setEnviando(false);
    if (resultado) {
      setCreado(resultado);
      setTexto("");
    }
  }

  return (
    <>
      <h1 tabIndex={-1}>Crear ticket</h1>
      {creado && (
        <div className="tarjeta confirmacion" role="status">
          <span className="rol-icono"><Icono nombre="bien" /></span>
          <div>
            <h2>Recibimos tu ticket {creado.id}</h2>
            <p>{creado.revision ? "Una persona lo revisará para enviarlo al área correcta." : `Lo enviamos al área de ${CATEGORIAS[creado.categoria].nombre}.`} <a href="#/mis-tickets">Ver mis tickets</a></p>
          </div>
        </div>
      )}
      <form className="tarjeta formulario angosto" onSubmit={enviar}>
        <label htmlFor="problema">Cuéntanos qué pasó</label>
        <p className="pista" id="ayuda">Di qué estabas haciendo, qué falló y si puedes seguir trabajando.</p>
        <textarea id="problema" aria-describedby="ayuda" rows={6} required maxLength={5000} value={texto} onChange={(e) => setTexto(e.target.value)} />
        <button className="principal" disabled={enviando || !texto.trim()}>{enviando ? "Enviando…" : "Enviar ticket"}</button>
      </form>
    </>
  );
}
