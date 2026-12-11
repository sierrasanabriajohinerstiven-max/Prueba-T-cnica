// Recuadro breve al inicio de cada página: qué hace y qué parte del backend usa.
export default function ComoFunciona({ children }) {
  return (
    <aside className="como-funciona">
      <strong>Cómo funciona</strong>
      <p>{children}</p>
    </aside>
  );
}
