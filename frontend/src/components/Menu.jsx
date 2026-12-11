import { RUTAS } from "../rutas.js";
import Icono from "./Icono.jsx";

const CONEXION = { cargando: "Conectando con el servidor…", listo: "Servidor en línea", caido: "Servidor apagado" };

export default function Menu({ ruta, conexion, pendientes }) {
  return (
    <header className="menu">
      <a className="marca" href="#/"><Icono nombre="soporte" />Clasificador de soporte</a>
      <nav aria-label="Principal">
        {RUTAS.map(({ ruta: clave, nombre }) => (
          <a key={clave} href={`#/${clave}`} aria-current={ruta === clave ? "page" : undefined}>
            <span>{nombre}</span>
            {clave === "revision" && pendientes > 0 && <b className="contador">{pendientes}</b>}
          </a>
        ))}
      </nav>
      <div className="menu-pie">
        <span className={`conexion ${conexion}`} role="status">{CONEXION[conexion]}</span>
      </div>
    </header>
  );
}
