// Íconos de línea: toman el color del texto que los rodea.
const TRAZOS = {
  revision: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21v-1a6 6 0 0 1 11-3.3M15 18l2.5 2.5L22 16",
  llave: "M8 20a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM11.2 12.3 20 3.5M16 7.5l3 3",
  factura: "M5 3v18l2.3-1.5L9.7 21l2.3-1.5 2.3 1.5 2.4-1.5L19 21V3H5ZM9 8h6M9 12h6",
  herramienta: "M14.5 6.5a4.5 4.5 0 0 1 5.8-3.1L17.5 6.2l.3 2 2 .3 2.8-2.8a4.5 4.5 0 0 1-6.1 5.4L7 20.6A2.5 2.5 0 0 1 3.4 17l9.5-9.5",
  mensaje: "M4 4h16v12H10l-5 4v-4H4V4Z",
  alerta: "M12 3 2 20h20L12 3ZM12 10v4M12 17.2v.1",
  cerrar: "M6 6l12 12M18 6 6 18",
  soporte: "M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4v-5ZM17 14h3v5h-3v-5ZM18 19a4 4 0 0 1-4 2.5h-2",
};

export default function Icono({ nombre }) {
  return (
    <svg className="icono" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}
