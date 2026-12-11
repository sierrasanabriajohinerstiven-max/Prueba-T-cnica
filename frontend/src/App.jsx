import { useEffect, useState } from "react";
import { clasificar, obtenerHistorial } from "./api.js";
import TablaResultados from "./TablaResultados.jsx";

const EJEMPLO = [
  { id: "T01", texto: "Cambié de celular y no puedo iniciar sesión. Puedo seguir atendiendo desde el equipo de caja." },
  { id: "T02", texto: "Me llegaron dos facturas por la misma compra. ¿Me ayudan a revisar el cobro?" },
  { id: "T03", texto: "El sistema de ventas se cierra al confirmar cualquier pedido. Tenemos todas las cajas paradas y no hay otra forma de registrar pedidos." },
  { id: "T04", texto: "Desde el cambio de ayer me sale un aviso y no me deja avanzar. ¿Me ayudan?" },
  { id: "T05", texto: "   " },
  { id: "T06", texto: "¿Pueden agregar una opción para cambiar el color del reporte?" },
];

export default function App() {
  const [entrada, setEntrada] = useState(JSON.stringify(EJEMPLO, null, 2));
  const [resultados, setResultados] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  // Al abrir la página, carga el historial guardado en la base de datos.
  useEffect(() => {
    obtenerHistorial().then(setHistorial).catch(() => {});
  }, []);

  async function enviar() {
    setError("");
    let tickets;
    try {
      tickets = JSON.parse(entrada);
    } catch {
      setError("El texto no es un JSON válido.");
      return;
    }
    setCargando(true);
    try {
      setResultados(await clasificar(tickets));
      setHistorial(await obtenerHistorial());
    } catch (e) {
      setError(`No se pudo clasificar: ${e.message}. ¿Está encendido el backend?`);
    } finally {
      setCargando(false);
    }
  }

  return (
    <main>
      <h1>Clasificador de solicitudes de soporte</h1>
      <p className="subtitulo">Pega una lista de tickets en JSON (con <code>id</code> y <code>texto</code>) y clasifícalos.</p>

      <textarea value={entrada} onChange={(e) => setEntrada(e.target.value)} rows={12} />
      <div className="acciones">
        <button onClick={enviar} disabled={cargando}>{cargando ? "Clasificando…" : "Clasificar"}</button>
        <button className="secundario" onClick={() => setEntrada(JSON.stringify(EJEMPLO, null, 2))}>Cargar ejemplo</button>
      </div>
      {error && <p className="error">{error}</p>}

      <h2>Resultados</h2>
      <TablaResultados resultados={resultados} />

      <h2>Historial (base de datos)</h2>
      <TablaResultados resultados={historial} />
    </main>
  );
}
