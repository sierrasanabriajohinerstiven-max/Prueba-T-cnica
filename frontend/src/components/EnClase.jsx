// Recuadro que conecta cada página con la explicación de clase (la recepción del hospital).
export default function EnClase({ children }) {
  return (
    <aside className="en-clase">
      <strong>En clase lo vimos así</strong>
      <p>{children}</p>
    </aside>
  );
}
