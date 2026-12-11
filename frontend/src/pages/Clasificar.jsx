import { useState } from "react";
import { clasificar } from "../api.js";
import ComoFunciona from "../components/ComoFunciona.jsx";
import Formulario from "../components/Formulario.jsx";
import Resultado from "../components/Resultado.jsx";

export default function Clasificar({ onError, onGuardado }) {
  const [lote, setLote] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function enviar(entrada) {
    onError("");
    setCargando(true);
    try {
      const resultados = await clasificar(entrada); // se guardan en la base de datos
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
      <h1 tabIndex={-1}>Clasificar tickets</h1>
      <ComoFunciona>
        Procesa uno o varios tickets como un lote: cada ticket se procesa aislado, así que un fallo no detiene
        a los demás. Los resultados <strong>se guardan</strong>: los que requieren revisión aparecen en
        <a href="#/revision">Revisión humana</a> y todos en el <a href="#/historial">Historial</a>.
      </ComoFunciona>
      <div className="mesa">
        <Formulario cargando={cargando} onEnviar={enviar} onError={onError} />
        <Resultado lote={lote} />
      </div>
    </>
  );
}
