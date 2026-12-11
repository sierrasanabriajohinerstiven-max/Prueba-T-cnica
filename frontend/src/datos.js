export const CATEGORIAS = {
  acceso: { nombre: "Acceso", icono: "llave" },
  facturacion: { nombre: "Facturación", icono: "factura" },
  falla_tecnica: { nombre: "Falla técnica", icono: "herramienta" },
  otro: { nombre: "Otro", icono: "mensaje" },
};

export const EJEMPLOS = [
  { nombre: "No puedo entrar", texto: "Cambié de celular y no puedo iniciar sesión. Puedo seguir atendiendo desde el equipo de caja." },
  { nombre: "Cobro doble", texto: "Me llegaron dos facturas por la misma compra. ¿Me ayudan a revisar el cobro?" },
  { nombre: "Cajas paradas", texto: "El sistema de ventas se cierra al confirmar cualquier pedido. Tenemos todas las cajas paradas y no hay otra forma de registrar pedidos." },
  { nombre: "Mensaje ambiguo", texto: "Desde el cambio de ayer me sale un aviso y no me deja avanzar. ¿Me ayudan?" },
  { nombre: "Fallo simulado", texto: "No me carga la página de reportes desde el lunes." },
];

// Los seis tickets del reto (los mismos de data/tickets.json) con su respuesta esperada.
const esperado = (categoria, prioridad, revision) => ({ categoria, prioridad, revision });
export const CASOS_RETO = [
  { id: "T01", texto: EJEMPLOS[0].texto, esperado: esperado("acceso", "normal", false) },
  { id: "T02", texto: EJEMPLOS[1].texto, esperado: esperado("facturacion", "normal", false) },
  { id: "T03", texto: EJEMPLOS[2].texto, esperado: esperado("falla_tecnica", "alta", false) },
  { id: "T04", texto: EJEMPLOS[3].texto, esperado: esperado("otro", "normal", true) },
  { id: "T05", texto: "   ", esperado: esperado("otro", "normal", true) },
  { id: "T06", texto: "¿Pueden agregar una opción para cambiar el color del reporte?", esperado: esperado("otro", "normal", false) },
];
export const TICKETS_RETO = CASOS_RETO.map(({ id, texto }) => ({ id, texto }));

// Los tickets creados por el rol Cliente llevan este prefijo.
export const PREFIJO_CLIENTE = "CLI-";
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
