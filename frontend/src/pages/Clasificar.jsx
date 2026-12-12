import { useState } from "react";
import { clasificar } from "../api.js";
import Formulario from "../components/Formulario.jsx";
import Resultado from "../components/Resultado.jsx";

export default function Clasificar({ onError, onGuardado }) {
  const [lote, setLote] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function enviar(entrada) {
    onError("");
    setCargando(true);
    try {
      const resultados = await clasificar(entrada); // POST /clasificar: se guardan en la base de datos
      setLote({ numero: Date.now(), items: resultados.map((resultado, i) => ({ texto: entrada[i].texto, resultado })) });
      onGuardado();
    } catch (e) {
      onError(e.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <header className="encabezado">
        <h1 tabIndex={-1}>Clasificar solicitudes</h1>
        <p className="pista">Carga un archivo de tickets o escribe un mensaje. Cada ticket recibe categoría, prioridad, revisión y motivo.</p>
      </header>
      <Formulario cargando={cargando} onEnviar={enviar} onError={onError} />
      <Resultado lote={lote} />
    </>
  );
}
