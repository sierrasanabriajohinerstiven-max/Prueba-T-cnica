// Roles de práctica: solo cambian lo que muestra la pantalla. No son un inicio de sesión real.
export const RUTAS = {
  crear: { nombre: "Crear ticket", icono: "crear" },
  "mis-tickets": { nombre: "Mis tickets", icono: "bandeja" },
  revisar: { nombre: "Por revisar", icono: "revision" },
  tickets: { nombre: "Todos los tickets", icono: "bandeja" },
  resumen: { nombre: "Resumen", icono: "grafica" },
  pruebas: { nombre: "Pruebas", icono: "prueba" },
};

export const ROLES = {
  cliente: {
    nombre: "Cliente", icono: "persona", rutas: ["crear", "mis-tickets"],
    descripcion: "Reporta un problema y consulta en qué va.",
  },
  agente: {
    nombre: "Agente de soporte", icono: "revision", rutas: ["revisar", "tickets", "pruebas"],
    descripcion: "Revisa los tickets dudosos y los asigna a un área.",
  },
  lider: {
    nombre: "Líder técnico", icono: "grafica", rutas: ["resumen", "tickets", "pruebas"],
    descripcion: "Mira cómo va el servicio y prueba el clasificador.",
  },
};
