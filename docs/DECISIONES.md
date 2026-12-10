# Registro de decisiones técnicas

Cada decisión sigue el formato: contexto → opciones → decisión → razón.

## D1. Lenguajes: Python (backend) + React (frontend)
- **Contexto:** el reto permite cualquier lenguaje; el líder técnico autorizó elegir frontend y backend.
- **Decisión:** Python con FastAPI para el backend, React para el frontend.
- **Razón:** Python es claro para la lógica de clasificación y tiene `pytest`; React permite una demo visual.

## D2. Modo de IA: simulación local
- **Contexto:** no hay API key disponible.
- **Decisión:** clasificador simulado (reglas + respuestas guardadas de un chat real), conectado al mismo validador.
- **Razón:** el reto lo permite explícitamente y hace la ejecución repetible sin credenciales.

## D3. Base de datos
_Pendiente de decidir._
