export const CATEGORIAS = {
  acceso: { nombre: "Acceso", icono: "🔑" },
  facturacion: { nombre: "Facturación", icono: "🧾" },
  falla_tecnica: { nombre: "Falla técnica", icono: "🛠️" },
  otro: { nombre: "Otro", icono: "💬" },
};

export const EJEMPLOS = [
  { nombre: "No puedo entrar", texto: "Cambié de celular y no puedo iniciar sesión. Puedo seguir atendiendo desde el equipo de caja." },
  { nombre: "Cobro doble", texto: "Me llegaron dos facturas por la misma compra. ¿Me ayudan a revisar el cobro?" },
  { nombre: "Cajas paradas", texto: "El sistema de ventas se cierra al confirmar cualquier pedido. Tenemos todas las cajas paradas y no hay otra forma de registrar pedidos." },
  { nombre: "Mensaje ambiguo", texto: "Desde el cambio de ayer me sale un aviso y no me deja avanzar. ¿Me ayudan?" },
  { nombre: "Fallo simulado", texto: "No me carga la página de reportes desde el lunes." },
];

// Los seis tickets del reto (los mismos de data/tickets.json).
export const TICKETS_RETO = [
  ...EJEMPLOS.slice(0, 4).map(({ texto }, i) => ({ id: `T0${i + 1}`, texto })),
  { id: "T05", texto: "   " },
  { id: "T06", texto: "¿Pueden agregar una opción para cambiar el color del reporte?" },
];

export function leerTickets(json) {
  let lista;
  try {
    lista = JSON.parse(json);
  } catch {
    throw new Error("El contenido no es un JSON válido.");
  }
  if (!Array.isArray(lista) || lista.length === 0) throw new Error("El JSON debe ser una lista con al menos un ticket.");
  lista.forEach((t, i) => {
    if (typeof t?.id !== "string" || (t.texto != null && typeof t.texto !== "string"))
      throw new Error(`El ticket ${i + 1} debe tener "id" y "texto" como texto.`);
  });
  return lista;
}

export function descargarJson(datos, nombre) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" }));
  Object.assign(document.createElement("a"), { href: url, download: nombre }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
