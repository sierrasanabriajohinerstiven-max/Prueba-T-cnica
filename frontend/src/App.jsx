import { useEffect, useRef, useState } from "react";
import { obtenerHistorial, resolverRevision } from "./api.js";
import DetalleTicket from "./components/DetalleTicket.jsx";
import Menu from "./components/Menu.jsx";
import CasosReto from "./pages/CasosReto.jsx";
import Clasificar from "./pages/Clasificar.jsx";
import Historial from "./pages/Historial.jsx";
import PasoAPaso from "./pages/PasoAPaso.jsx";
import Revision from "./pages/Revision.jsx";
import { RUTAS } from "./rutas.js";

const leerRuta = () => window.location.hash.replace(/^#\/?/, "");

export default function App() {
  const [ruta, setRuta] = useState(leerRuta);
  const [tickets, setTickets] = useState([]); // lo guardado en la base de datos
  const [abierto, setAbierto] = useState(null); // ticket abierto en la ventana de detalle
  const [conexion, setConexion] = useState("cargando");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const principal = useRef(null);
  const primeraVez = useRef(true);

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
    const alCambiar = () => setRuta(leerRuta());
    window.addEventListener("hashchange", alCambiar);
    return () => window.removeEventListener("hashchange", alCambiar);
  }, []);

  // Al cambiar de página: datos frescos, título y foco en el encabezado.
  useEffect(() => {
    refrescar();
    document.title = `${RUTAS.find((r) => r.ruta === ruta)?.nombre ?? "Paso a paso"} | Clasificador de soporte`;
    setAbierto(null);
    if (!primeraVez.current) {
      window.scrollTo(0, 0);
      principal.current.querySelector("h1")?.focus({ preventScroll: true });
    }
    primeraVez.current = false;
  }, [ruta]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  async function resolver(registro, decision) {
    await resolverRevision(registro, decision);
    setAviso("Decisión guardada: el ticket salió de revisión.");
    refrescar();
  }

  function pagina() {
    switch (ruta) {
      case "": return <PasoAPaso />;
      case "casos": return <CasosReto onError={setError} />;
      case "clasificar": return <Clasificar onError={setError} onGuardado={refrescar} />;
      case "revision": return <Revision tickets={tickets} onAbrir={setAbierto} />;
      case "historial": return <Historial tickets={tickets} onAbrir={setAbierto} />;
      default: return (
        <div className="tarjeta centrado">
          <h1 tabIndex={-1}>No encontramos esta página</h1>
          <a href="#/">Volver a Paso a paso</a>
        </div>
      );
    }
  }

  return (
    <div className="sitio">
      <Menu ruta={ruta} conexion={conexion} pendientes={tickets.filter((t) => t.revision).length} />
      <main ref={principal}>
        {error && (
          <div className="error fila" role="alert">
            <span>{error}</span>
            {conexion === "caido" && <button type="button" className="enlace" onClick={refrescar}>Reintentar</button>}
          </div>
        )}
        {pagina()}
      </main>
      {abierto && <DetalleTicket key={abierto.registro} ticket={abierto} onCerrar={() => setAbierto(null)} onResolver={resolver} />}
      <div className={`aviso ${aviso ? "visible" : ""}`} role="status">{aviso}</div>
    </div>
  );
}
