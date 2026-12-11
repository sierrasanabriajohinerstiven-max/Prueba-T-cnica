import { ROLES, RUTAS } from "../roles.js";
import Icono from "./Icono.jsx";

const CONEXION = { cargando: "Conectando…", listo: "En línea", caido: "Sin conexión" };

export default function Menu({ rol, ruta, conexion, pendientes, onCambiarRol }) {
  const enlaces = [["", { nombre: "Inicio", icono: "inicio" }], ...(rol ? ROLES[rol].rutas.map((r) => [r, RUTAS[r]]) : [])];
  return (
    <header className="menu">
      <a className="marca" href="#/"><Icono nombre="soporte" />Mesa de soporte</a>
      <nav aria-label="Principal">
        {enlaces.map(([clave, { nombre, icono }]) => (
          <a key={clave} href={`#/${clave}`} aria-current={ruta === clave ? "page" : undefined}>
            <Icono nombre={icono} />{nombre}
            {clave === "revisar" && pendientes > 0 && <b className="contador">{pendientes}</b>}
          </a>
        ))}
      </nav>
      <div className="menu-pie">
        <label>Estás practicando como
          <select value={rol} onChange={(e) => onCambiarRol(e.target.value)}>
            {!rol && <option value="">Elige un rol</option>}
            {Object.entries(ROLES).map(([clave, { nombre }]) => <option key={clave} value={clave}>{nombre}</option>)}
          </select>
        </label>
        <span className={`conexion ${conexion}`} role="status">{CONEXION[conexion]}</span>
      </div>
    </header>
  );
}
