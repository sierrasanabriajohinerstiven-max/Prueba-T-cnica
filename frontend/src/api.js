// Toda la comunicación con el backend está aquí. Si cambia la URL, se cambia solo en este archivo.
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export async function clasificar(tickets) {
  const respuesta = await fetch(`${API_URL}/clasificar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tickets),
  });
  if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}`);
  return respuesta.json();
}

export async function obtenerHistorial() {
  const respuesta = await fetch(`${API_URL}/historial`);
  if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}`);
  return respuesta.json();
}
