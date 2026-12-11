// Cada valor del contrato con una explicación y un ejemplo: se muestran al pasar el mouse por las etiquetas.
export const CATEGORIAS = {
  acceso: { nombre: "Acceso", icono: "llave", ayuda: "Problemas para entrar al sistema. Ej.: «No puedo iniciar sesión»." },
  facturacion: { nombre: "Facturación", icono: "factura", ayuda: "Cobros, facturas y pagos. Ej.: «Me llegaron dos facturas por la misma compra»." },
  falla_tecnica: { nombre: "Falla técnica", icono: "herramienta", ayuda: "El sistema no funciona como debe. Ej.: «El sistema se cierra al confirmar un pedido»." },
  otro: { nombre: "Otro", icono: "mensaje", ayuda: "Mensaje claro que no es de las tres áreas, o que debe revisar una persona. Ej.: «¿Pueden agregar una opción para cambiar el color?»." },
};

export const PRIORIDADES = {
  alta: { nombre: "Alta", ayuda: "La operación está detenida y no hay alternativa. Ej.: «Las cajas están paradas y no hay otra forma de registrar pedidos»." },
  normal: { nombre: "Normal", ayuda: "La operación sigue o hay una alternativa. Ej.: «No puedo iniciar sesión, pero atiendo desde el equipo de caja»." },
};

export const AYUDA_REVISION =
  "Lo decide una persona: el mensaje está vacío, es ambiguo o el validador rechazó la respuesta del clasificador. Ej.: «Me sale un aviso y no me deja avanzar».";

// Mensajes de ejemplo para probar rápido. «Respuesta inválida» usa la respuesta preparada
// de la simulación (backend/simulacion/respuestas.json), que el validador rechaza.
export const EJEMPLOS = [
  { nombre: "Acceso", texto: "Cambié de celular y no puedo iniciar sesión. Puedo seguir atendiendo desde el equipo de caja." },
  { nombre: "Facturación", texto: "Me llegaron dos facturas por la misma compra. ¿Me ayudan a revisar el cobro?" },
  { nombre: "Falla crítica", texto: "El sistema de ventas se cierra al confirmar cualquier pedido. Tenemos todas las cajas paradas y no hay otra forma de registrar pedidos." },
  { nombre: "Ambiguo", texto: "Desde el cambio de ayer me sale un aviso y no me deja avanzar. ¿Me ayudan?" },
  { nombre: "Respuesta del chat", texto: "Desde esta mañana la impresora de facturas no imprime y no podemos entregar ninguna factura a los clientes. No tenemos otra impresora." },
  { nombre: "Respuesta inválida", texto: "No me carga la página de reportes desde el lunes." },
];

// Los tickets de data/tickets.json, para cargarlos con un clic.
export const TICKETS_RETO = [
  { id: "T01", texto: EJEMPLOS[0].texto },
  { id: "T02", texto: EJEMPLOS[1].texto },
  { id: "T03", texto: EJEMPLOS[2].texto },
  { id: "T04", texto: EJEMPLOS[3].texto },
  { id: "T05", texto: "   " },
  { id: "T06", texto: "¿Pueden agregar una opción para cambiar el color del reporte?" },
];

export const nuevoId = (prefijo) => `${prefijo}${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

// SQLite devuelve la fecha UTC sin zona horaria; se agrega para mostrar la hora local.
export const fecha = (iso) =>
  new Date(/(Z|[+-]\d\d:\d\d)$/.test(iso) ? iso : `${iso}Z`).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });

export function leerTickets(json) {
  let lista;
  try {
    lista = JSON.parse(json);
  } catch {
    throw new Error("El contenido no es un JSON válido.");
  }
  if (!Array.isArray(lista) || lista.length === 0) throw new Error("El JSON debe ser una lista con al menos un ticket.");
  if (lista.length > 200) throw new Error("Envía máximo 200 tickets a la vez.");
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
