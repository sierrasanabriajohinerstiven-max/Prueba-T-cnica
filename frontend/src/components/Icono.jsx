// Íconos de línea: toman el color del texto que los rodea.
const TRAZOS = {
  inicio: "M3 11 12 3l9 8M5 9.5V21h14V9.5M10 21v-6h4v6",
  crear: "M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4",
  bandeja: "M3 13h5l1.5 3h5L16 13h5M5.5 5h13L21 13v6H3v-6l2.5-8Z",
  revision: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21v-1a6 6 0 0 1 11-3.3M15 18l2.5 2.5L22 16",
  grafica: "M4 4v16h16M8 16v-4M12.5 16V8M17 16v-6",
  prueba: "M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7.5 14.5h9",
  persona: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM4 21a8 8 0 0 1 16 0",
  llave: "M8 20a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM11.2 12.3 20 3.5M16 7.5l3 3",
  factura: "M5 3v18l2.3-1.5L9.7 21l2.3-1.5 2.3 1.5 2.4-1.5L19 21V3H5ZM9 8h6M9 12h6",
  herramienta: "M14.5 6.5a4.5 4.5 0 0 1 5.8-3.1L17.5 6.2l.3 2 2 .3 2.8-2.8a4.5 4.5 0 0 1-6.1 5.4L7 20.6A2.5 2.5 0 0 1 3.4 17l9.5-9.5",
  mensaje: "M4 4h16v12H10l-5 4v-4H4V4Z",
  enviar: "M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z",
  alerta: "M12 3 2 20h20L12 3ZM12 10v4M12 17.2v.1",
  bien: "M4 12.5 9.5 18 20 6.5",
  cerrar: "M6 6l12 12M18 6 6 18",
  pasos: "M5 4h4v4H5V4ZM15 10h4v4h-4v-4ZM5 16h4v4H5v-4ZM9 6h3a2 2 0 0 1 2 2v2M15 14v2a2 2 0 0 1-2 2H9",
  soporte: "M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4v-5ZM17 14h3v5h-3v-5ZM18 19a4 4 0 0 1-4 2.5h-2",
};

export default function Icono({ nombre }) {
  return (
    <svg className="icono" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}
