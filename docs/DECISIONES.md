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

## D3. Base de datos: SQLite por defecto, PostgreSQL por configuración
- **Contexto:** el reto no exige persistencia; el proyecto debe ejecutarse en local sin fricción.
- **Opciones:** PostgreSQL local (requiere instalar servidor) / SQLite (archivo, viene con Python).
- **Decisión:** SQLAlchemy como capa de acceso; `DATABASE_URL` elige el motor. Por defecto `sqlite:///soporte.db`.
- **Razón:** quien clone el repo lo ejecuta sin instalar nada, y pasar a PostgreSQL es cambiar una variable de entorno, sin tocar código.

## D4. El script y la API comparten el mismo núcleo
- **Contexto:** el reto pide un script o un endpoint; se quería también una interfaz web.
- **Decisión:** `clasificar.py` y `api.py` solo leen la entrada y llaman a `procesar_lote`. La base de datos y React son capas opcionales.
- **Razón:** la lógica evaluada existe en un solo lugar y se prueba una vez. Si la API o el frontend fallan, el script sigue funcionando.

## D5. Roles de práctica sin inicio de sesión
- **Contexto:** se quería practicar el recorrido de un ticket como cliente, agente y líder técnico.
- **Decisión:** el rol se elige en la pantalla y solo cambia los menús; la API no verifica permisos.
- **Razón:** el reto no pide usuarios y el proyecto corre en local. Para publicarlo habría que agregar inicio de sesión y permisos en la API.
