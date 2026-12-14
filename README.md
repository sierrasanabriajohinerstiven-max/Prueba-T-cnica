# Clasificador de solicitudes de soporte

Prototipo local que, para cada ticket de soporte, sugiere el área (`acceso`, `facturacion`,
`falla_tecnica`, `otro`), la prioridad y si necesita revisión humana.
Reto técnico ST&T / Práctica SENA.

![Clasificación de data/tickets.json en la interfaz web](docs/captura.png)

## Ejecución

Requisitos: Python 3.10+ y, para la interfaz web, Node 18+.

**Inicio rápido:** `iniciar.bat` (Windows) o `./iniciar.sh` (Mac/Linux) instala dependencias,
levanta backend y frontend y abre http://localhost:5173.

**Script (entrada y salida que pide el reto):**
```bash
cd backend
pip install -r requirements.txt
python clasificar.py ../data/tickets.json              # imprime el resultado
python clasificar.py ../data/tickets.json salida.json  # además lo guarda
```

**API:**
```bash
cd backend
uvicorn app.api:app --reload      # documentación en http://localhost:8000/docs
```

| Endpoint | Uso |
|---|---|
| `POST /clasificar` | Clasifica una lista de tickets y la guarda (`?guardar=false` para no guardar) |
| `GET /historial` | Últimas clasificaciones guardadas |
| `PATCH /historial/{registro}` | Registra el área y la prioridad que decide una persona |

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Arquitectura

```
ticket ─► ¿texto vacío? ──sí──► otro / normal / revision=true   (sin llamar al clasificador)
             │ no
             ▼
        clasificador ─► validador ──inválido o error──► otro / normal / revision=true
                            │ válido
                            ▼
                        resultado        (cada ticket se procesa aislado: el lote nunca se detiene)
```

| Componente | Responsabilidad |
|---|---|
| `backend/app/procesador.py` | Orquesta el flujo por ticket; resuelve el texto vacío y aísla los fallos |
| `backend/app/clasificadores.py` | Clasificadores intercambiables con la misma interfaz `clasificar(texto)` |
| `backend/app/validador.py` | Verifica el contrato de salida (4 reglas) antes de aceptar una respuesta |
| `backend/app/esquema.py` | Valores permitidos: única fuente para el validador y la API |
| `backend/app/api.py` | API FastAPI con validación y límites de entrada |
| `backend/app/db.py` | Persistencia con SQLAlchemy (SQLite por defecto, PostgreSQL por configuración) |
| `backend/clasificar.py` | Script de línea de comandos sobre el mismo núcleo |
| `frontend/src/` | React: clasificar, revisión humana e historial; cliente de la API en `api.js` |

La interfaz tiene 3 páginas: **Clasificar** (archivo JSON o un mensaje; muestra la salida en el mismo orden
y permite descargarla), **Revisión humana** (una persona asigna área y prioridad a los tickets dudosos) e
**Historial**. Al pasar el mouse por una categoría, prioridad o revisión se ve qué significa con un ejemplo.
No tiene autenticación: es un prototipo de uso local.

## Modo de IA: simulación local

No usé un modelo en vivo para que la ejecución sea repetible y no dependa de credenciales.
Todos los clasificadores pasan por el mismo validador:

- `ClasificadorReglas`: reglas por palabras clave. El motivo cita las palabras del mensaje que llevaron a la decisión
  y, si la prioridad es alta, explica por qué.
- `ClasificadorRespuestasGuardadas`: respuestas de `backend/simulacion/respuestas.json`, marcadas por `origen`:
  - `"chat"`: respuesta **real** de un chat de IA ante un ticket ficticio (válida).
  - `"preparada"`: respuesta construida para probar el rechazo del validador (inválida).
- `ClasificadorRoto`: falla a propósito (salida inválida o excepción) para probar el aislamiento del lote.

**Reproducir una salida válida y una fallida:**
- Con pruebas: `python -m pytest -v -k "respuestas_guardadas or fallo"` (desde `backend/`).
- En la interfaz, **Clasificar → Un mensaje**: el ejemplo «Respuesta del chat» usa la respuesta real y el validador
  la aprueba (`falla_tecnica`, `alta`); «Respuesta inválida» usa la preparada y el validador la rechaza
  (`otro`, `normal`, revisión humana, con el motivo del rechazo).

## Pruebas

```bash
cd backend
python -m pytest -v
```

| # | Caso del reto | Entrada | Esperado |
|---|---|---|---|
| 1 | Solicitud clara | T03: *"…cajas paradas y no hay otra forma…"* | `falla_tecnica`, `alta`, `revision: false` |
| 2 | Solicitud ambigua | T04: *"…me sale un aviso y no me deja avanzar"* | `otro`, `normal`, `revision: true` |
| 3 | Texto vacío | T05: `"   "` | `otro`, `normal`, `revision: true`, sin llamar al clasificador |
| 4 | Fallo del clasificador | Lote de 2 tickets con `ClasificadorRoto` | Ambos en revisión, mismo orden, ninguno perdido |

Además hay pruebas de la API (persistencia, revisión humana, límites de entrada, texto `null`), de las respuestas
guardadas, de mensajes nuevos escritos de otra forma (plural, pasado, sin tildes), de entradas mal formadas
(texto que no es texto o ticket que no es un objeto: van a revisión sin detener el lote) y de motivos basados
en el mensaje. 22 pruebas en total.

## Decisión técnica: separar el validador del clasificador

El procesador solo conoce `clasificar(texto)`, y toda respuesta pasa por `validador.py`.
Un modelo de IA puede devolver categorías inventadas, `"false"` como texto, motivos vacíos o no responder;
con esta separación un error afecta solo a ese ticket, que queda en revisión humana. Además, conectar
un modelo real es agregar un clasificador nuevo sin tocar el procesador ni el validador.

Otras decisiones (base de datos, núcleo compartido, diseño de la interfaz) en [`docs/DECISIONES.md`](docs/DECISIONES.md).

## Mejora prioritaria: conectar un modelo de IA real

Las reglas no entienden contexto. Ante *"la impresora de facturas no imprime… no tenemos otra impresora"*
responden `facturacion` / `normal`, mientras que el modelo respondió `falla_tecnica` / `alta`, que es lo correcto.
Agregaría un `ClasificadorIA` con la clave en una variable de entorno y las reglas como respaldo.

## Uso de IA

Trabajé con Claude como asistente: primero para entender el reto y el tema, y después para construir y verificar
el proyecto por partes, tomando yo las decisiones de alcance y diseño. También usé un chat de IA para obtener la
respuesta real de la simulación. El detalle, con el intercambio documentado y cómo lo verifiqué, está en
[`docs/REGISTRO_IA.md`](docs/REGISTRO_IA.md).
