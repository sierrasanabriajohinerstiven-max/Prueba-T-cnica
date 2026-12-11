import { RUTAS } from "../rutas.js";
import Icono from "./Icono.jsx";

const CONEXION = { cargando: "Conectando con el backend…", listo: "Backend en línea", caido: "Backend apagado" };

export default function Menu({ ruta, conexion, pendientes }) {
  return (
    <header className="menu">
      <a className="marca" href="#/"><Icono nombre="soporte" />Clasificador de soporte</a>
      <nav aria-label="Principal">
        {RUTAS.map(({ ruta: clave, nombre, descripcion }, i) => (
          <a key={clave} href={`#/${clave}`} aria-current={ruta === clave ? "page" : undefined}>
            <span className="menu-numero">{i + 1}</span>
            <span className="menu-texto"><span>{nombre}</span><small>{descripcion}</small></span>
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
