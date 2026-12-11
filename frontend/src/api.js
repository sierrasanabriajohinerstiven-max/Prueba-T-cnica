// Toda la comunicación con el backend está aquí. Si cambia la URL, se cambia solo en este archivo.
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function pedir(ruta, metodo = "GET", cuerpo) {
  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: cuerpo ? { "Content-Type": "application/json" } : undefined,
      body: cuerpo && JSON.stringify(cuerpo),
    });
  } catch {
    throw new Error("No hay conexión con el servidor. Enciende el backend y vuelve a intentarlo.");
  }
  if (!respuesta.ok) throw new Error(`El servidor respondió con un error (${respuesta.status}).`);
  return respuesta.status === 204 ? null : respuesta.json();
}

export const clasificar = (tickets, guardar = true) => pedir(`/clasificar?guardar=${guardar}`, "POST", tickets);
export const verRecorrido = (texto, clasificador) => pedir("/recorrido", "POST", { texto, clasificador });
export const obtenerHistorial = () => pedir("/historial?limite=200");
export const resolverRevision = (registro, decision) => pedir(`/historial/${registro}`, "PATCH", decision);
