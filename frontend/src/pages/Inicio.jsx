import Icono from "../components/Icono.jsx";
import { ROLES } from "../roles.js";

const PRACTICA = [
  ["Crea un ticket", "Entra como Cliente y cuenta un problema poco claro, por ejemplo: «me sale un aviso»."],
  ["Asígnalo", "Cambia a Agente, abre el ticket en Por revisar y elige el área."],
  ["Mira el resultado", "Cambia a Líder técnico y revisa el Resumen."],
  ["Mira por dentro", "Abre Paso a paso y sigue un ticket por el clasificador y el validador."],
];

export default function Inicio({ rol, onElegir }) {
  return (
    <>
      <section className="portada">
        <h1 tabIndex={-1}>Cada solicitud, al área correcta</h1>
        <p>Escribe un problema y el sistema sugiere el área, la prioridad y si debe revisarlo una persona.</p>
      </section>
      <section>
        <h2>Elige con qué rol quieres practicar</h2>
        <div className="roles">
          {Object.entries(ROLES).map(([clave, { nombre, icono, descripcion }]) => (
            <button type="button" key={clave} className="tarjeta rol" aria-pressed={rol === clave} onClick={() => onElegir(clave)}>
              <span className="rol-icono"><Icono nombre={icono} /></span>
              <strong>{nombre}</strong>
              <span>{descripcion}</span>
              <span className="rol-entrar">Entrar</span>
            </button>
          ))}
        </div>
        <p className="pista">Es una simulación: no pide contraseña y puedes cambiar de rol cuando quieras.</p>
      </section>
      <section>
        <h2>Práctica sugerida</h2>
        <ol className="practica">
          {PRACTICA.map(([titulo, texto]) => <li key={titulo}><strong>{titulo}</strong><span>{texto}</span></li>)}
        </ol>
      </section>
    </>
  );
}
