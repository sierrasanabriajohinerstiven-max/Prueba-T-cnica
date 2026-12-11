import { useEffect, useState } from "react";
import { clasificar, obtenerHistorial, resolverRevision } from "./api.js";
import Bandeja from "./components/Bandeja.jsx";
import DetalleTicket from "./components/DetalleTicket.jsx";
import Formulario from "./components/Formulario.jsx";
import Resultado from "./components/Resultado.jsx";

const ESTADOS = { cargando: "Conectando…", listo: "Sistema en línea", caido: "Sin conexión" };

export default function App() {
  const [tickets, setTickets] = useState([]);
  const [lote, setLote] = useState(null);
  const [abierto, setAbierto] = useState(null);
  const [conexion, setConexion] = useState("cargando");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  async function refrescar() {
    try {
      setTickets(await obtenerHistorial());
      setConexion("listo");
      setError("");
    } catch (e) {
      setConexion("caido");
      setError(e.message);
    }
  }

  useEffect(() => {
    refrescar();
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  async function enviar(entrada) {
    setError("");
    setCargando(true);
    try {
      const resultados = await clasificar(entrada);
      setLote({ numero: Date.now(), items: resultados.map((resultado, i) => ({ texto: entrada[i].texto, resultado })) });
      await refrescar();
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  async function resolver(registro, decision) {
    await resolverRevision(registro, decision);
    setAviso("Ticket asignado correctamente.");
    refrescar();
  }

  return (
    <>
      <header className="portada">
        <div className="contenedor">
          <div className="fila">
            <span className="marca"><span aria-hidden="true">✦</span> Soporte</span>
            <span className={`conexion ${conexion}`} role="status">{ESTADOS[conexion]}</span>
          </div>
          <h1>Cada solicitud, al área correcta</h1>
          <p>Escribe lo que reporta el cliente y mira a qué área va, qué tan urgente es y si debe revisarlo una persona.</p>
        </div>
      </header>

      <main className="contenedor">
        {error && (
          <div className="error fila" role="alert">
            <span>{error}</span>
            {conexion === "caido" && <button type="button" className="enlace" onClick={refrescar}>Reintentar</button>}
          </div>
        )}
        <div className="mesa">
          <Formulario cargando={cargando} onEnviar={enviar} onError={setError} />
          <Resultado lote={lote} />
        </div>
        <Bandeja tickets={tickets} onAbrir={setAbierto} />
      </main>

      {abierto && <DetalleTicket key={abierto.registro} ticket={abierto} onCerrar={() => setAbierto(null)} onResolver={resolver} />}
      <div className={`aviso ${aviso ? "visible" : ""}`} role="status">{aviso}</div>
    </>
  );
}
