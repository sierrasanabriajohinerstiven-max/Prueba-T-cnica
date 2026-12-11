// Muestra una lista de resultados. Solo pinta datos: no llama a la API ni guarda estado.
export default function TablaResultados({ resultados }) {
  if (resultados.length === 0) return <p className="vacio">Sin resultados todavía.</p>;

  return (
    <table>
      <thead>
        <tr>
          <th>ID</th><th>Categoría</th><th>Prioridad</th><th>Revisión</th><th>Motivo</th>
        </tr>
      </thead>
      <tbody>
        {resultados.map((r, i) => (
          <tr key={`${r.id}-${i}`} className={r.revision ? "fila-revision" : ""}>
            <td>{r.id}</td>
            <td><span className={`etiqueta ${r.categoria}`}>{r.categoria}</span></td>
            <td><span className={`etiqueta prioridad-${r.prioridad}`}>{r.prioridad}</span></td>
            <td>{r.revision ? "👤 Sí" : "No"}</td>
            <td>{r.motivo}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
