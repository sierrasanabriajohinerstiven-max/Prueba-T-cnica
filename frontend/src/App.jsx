import { useEffect, useRef, useState } from "react";
import { clasificar, obtenerHistorial, resolverRevision } from "./api.js";
import DetalleTicket from "./components/DetalleTicket.jsx";
import Menu from "./components/Menu.jsx";
import { PREFIJO_CLIENTE, nuevoId } from "./datos.js";
import CrearTicket from "./pages/CrearTicket.jsx";
import Inicio from "./pages/Inicio.jsx";
import MisTickets from "./pages/MisTickets.jsx";
import PasoAPaso from "./pages/PasoAPaso.jsx";
import Pruebas from "./pages/Pruebas.jsx";
import Resumen from "./pages/Resumen.jsx";
import Tickets from "./pages/Tickets.jsx";
import { ROLES, RUTAS } from "./roles.js";

const leerRuta = () => window.location.hash.replace(/^#\/?/, "");

function rolGuardado() {
  const rol = sessionStorage.getItem("rol");
  return Object.hasOwn(ROLES, rol) ? rol : "";
}

export default function App() {
  const [rol, setRol] = useState(rolGuardado);
  const [ruta, setRuta] = useState(leerRuta);
  const [tickets, setTickets] = useState([]);
  const [abierto, setAbierto] = useState(null);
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
    document.title = `${RUTAS[ruta]?.nombre ?? "Inicio"} | Mesa de soporte`;
    setAbierto(null);
    if (!primeraVez.current) {
      window.scrollTo(0, 0);
      principal.current.querySelector("h1")?.focus({ preventScroll: true });
    }
    primeraVez.current = false;
  }, [ruta, rol]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  function cambiarRol(nuevo) {
    sessionStorage.setItem("rol", nuevo);
    setRol(nuevo);
    window.location.hash = `#/${ROLES[nuevo].rutas[0]}`;
  }

  async function crear(texto) {
    try {
      const [resultado] = await clasificar([{ id: nuevoId(PREFIJO_CLIENTE), texto }]);
      refrescar();
      return resultado;
    } catch (e) {
      setError(e.message);
      return null;
    }
  }

  async function resolver(registro, decision) {
    await resolverRevision(registro, decision);
    setAviso("Ticket asignado correctamente.");
    refrescar();
  }

  function pagina() {
    if (ruta === "") return <Inicio rol={rol} onElegir={cambiarRol} />;
    if (!Object.hasOwn(RUTAS, ruta)) return <Aviso titulo="No encontramos esta página" texto="Revisa la dirección o vuelve al inicio." />;
    if (!rol) return <Aviso titulo="Primero elige un rol" texto="En Inicio puedes escoger con qué rol practicar." />;
    if (!ROLES[rol].rutas.includes(ruta)) return <Aviso titulo="Tu rol no tiene acceso" texto={`${ROLES[rol].nombre} no puede ver «${RUTAS[ruta].nombre}». Cambia de rol en el menú.`} />;
    switch (ruta) {
      case "crear": return <CrearTicket onCrear={crear} />;
      case "mis-tickets": return <MisTickets tickets={tickets} />;
      case "resumen": return <Resumen tickets={tickets} />;
      case "pruebas": return <Pruebas onError={setError} />;
      case "paso-a-paso": return <PasoAPaso />;
      default: return <Tickets tickets={tickets} soloRevision={ruta === "revisar"} onAbrir={setAbierto} />;
    }
  }

  return (
    <div className="sitio">
      <Menu rol={rol} ruta={ruta} conexion={conexion} pendientes={tickets.filter((t) => t.revision).length} onCambiarRol={cambiarRol} />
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

function Aviso({ titulo, texto }) {
  return (
    <div className="tarjeta centrado">
      <h1 tabIndex={-1}>{titulo}</h1>
      <p>{texto}</p>
      <a href="#/">Ir al inicio</a>
    </div>
  );
}
