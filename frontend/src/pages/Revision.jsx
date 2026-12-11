import Bandeja from "../components/Bandeja.jsx";
import EnClase from "../components/EnClase.jsx";

export default function Revision({ tickets, onAbrir }) {
  return (
    <>
      <h1 tabIndex={-1}>Revisión humana</h1>
      <EnClase>
        Es el <strong>supervisor</strong>: los papelitos en blanco, los ambiguos y los que el validador rechazó
        (<code>revision: true</code>). El programa no adivina; aquí <strong>una persona</strong> abre el ticket y decide el área.
        Su decisión también se revisa contra <code>esquema.py</code>.
      </EnClase>
      <Bandeja tickets={tickets.filter((t) => t.revision)} onAbrir={onAbrir}
        vacio="No hay tickets por revisar. Clasifica un mensaje ambiguo en la página 3 y vuelve aquí." />
    </>
  );
}
