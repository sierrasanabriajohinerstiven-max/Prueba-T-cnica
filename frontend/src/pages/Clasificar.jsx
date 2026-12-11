import { useState } from "react";
import { clasificar } from "../api.js";
import EnClase from "../components/EnClase.jsx";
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
      <EnClase>
        Es la recepción trabajando con muchos papelitos: cada uno pasa por Vacío → Clasificar → Validar,
        y si uno falla, los demás siguen. A diferencia de las páginas 1 y 2, aquí <strong>sí se guarda</strong>:
        los dudosos aparecen en <a href="#/revision">Revisión humana</a> y todos en el <a href="#/historial">Historial</a>.
      </EnClase>
      <div className="mesa">
        <Formulario cargando={cargando} onEnviar={enviar} onError={onError} />
        <Resultado lote={lote} />
      </div>
    </>
  );
}
