// Roles de práctica: solo cambian lo que muestra la pantalla. No son un inicio de sesión real.
export const RUTAS = {
  crear: { nombre: "Crear ticket", icono: "crear" },
  "mis-tickets": { nombre: "Mis tickets", icono: "bandeja" },
  revisar: { nombre: "Por revisar", icono: "revision" },
  tickets: { nombre: "Todos los tickets", icono: "bandeja" },
  resumen: { nombre: "Resumen", icono: "grafica" },
  pruebas: { nombre: "Pruebas", icono: "prueba" },
  "paso-a-paso": { nombre: "Paso a paso", icono: "pasos" },
};

export const ROLES = {
  cliente: {
    nombre: "Cliente", icono: "persona", rutas: ["crear", "mis-tickets", "paso-a-paso"],
    descripcion: "Reporta un problema y consulta en qué va.",
  },
  agente: {
    nombre: "Agente de soporte", icono: "revision", rutas: ["revisar", "tickets", "pruebas", "paso-a-paso"],
    descripcion: "Revisa los tickets dudosos y los asigna a un área.",
  },
  lider: {
    nombre: "Líder técnico", icono: "grafica", rutas: ["resumen", "tickets", "pruebas", "paso-a-paso"],
    descripcion: "Mira cómo va el servicio y prueba el clasificador.",
  },
};
