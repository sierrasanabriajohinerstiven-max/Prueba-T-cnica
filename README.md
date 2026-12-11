# Clasificador de solicitudes de soporte

Prototipo local que sugiere a qué área enviar cada ticket de soporte (`acceso`, `facturacion`,
`falla_tecnica`, `otro`), con qué prioridad, y cuándo necesita revisión humana.
Reto técnico ST&T / Práctica SENA.

![Captura de la aplicación](docs/captura.png)

## Cómo ejecutar

**Atajo:** `iniciar.bat` (doble clic en Windows) o `./iniciar.sh` (Mac/Linux) instala todo, enciende backend y frontend y abre http://localhost:5173.

Requisitos: Python 3.10 o superior. Node 18 o superior solo para el frontend.

**1. Script (lo que pide el reto):**
```bash
cd backend
pip install -r requirements.txt
python clasificar.py ../data/tickets.json            # imprime el resultado
python clasificar.py ../data/tickets.json salida.json  # además lo guarda en un archivo
```

**2. API + base de datos (opcional):**
```bash
cd backend
uvicorn app.api:app --reload
```
- `POST /clasificar`: recibe la lista de tickets y devuelve los resultados (y los guarda, salvo con `?guardar=false`).
- `POST /recorrido`: clasifica un ticket y devuelve lo que hizo cada pieza (no guarda).
- `GET /historial`: últimas clasificaciones guardadas.
- `PATCH /historial/{registro}`: guarda el área y la prioridad que decide una persona.
- Documentación interactiva: http://localhost:8000/docs
- Base de datos: SQLite (`backend/soporte.db`) por defecto. Para PostgreSQL:
  `pip install psycopg2-binary` y `DATABASE_URL=postgresql://usuario:clave@localhost/soporte`.

**3. Frontend React (opcional, con la API encendida):**
```bash
cd frontend
npm install
npm run dev        # abre http://localhost:5173
```

### Roles de práctica

La página simula un sitio de soporte. El rol se elige en Inicio o en el menú:

| Rol | Menús |
|---|---|
| Cliente | Crear ticket, Mis tickets |
| Agente de soporte | Por revisar, Todos los tickets, Pruebas |
| Líder técnico | Resumen, Todos los tickets, Pruebas |

![Paso a paso: cada pieza del programa con un ticket](docs/captura-paso-a-paso.png)

Son roles de práctica: cambian lo que se ve, pero no hay contraseñas ni permisos en la API.
Por eso el proyecto es solo para uso local.

## Cómo funciona

```
ticket ─► ¿texto vacío? ──sí──► otro / normal / revision=true   (no se llama al clasificador)
             │ no
             ▼
        clasificador ─► validador ──inválido o error──► otro / normal / revision=true
                            │ válido
                            ▼
                         resultado      (cada ticket es independiente: el lote nunca se detiene)
```

| Archivo | Responsabilidad |
|---|---|
| `backend/clasificar.py` | Lee el JSON de entrada y escribe el de salida |
| `backend/app/procesador.py` | Orden de los pasos, texto vacío y manejo de fallos por ticket |
| `backend/app/clasificadores.py` | Clasificadores intercambiables (reglas, respuestas guardadas, roto) |
| `backend/app/validador.py` | Comprueba que la salida cumpla el contrato |
| `backend/app/esquema.py` | Valores permitidos y resultado de revisión |
| `backend/app/api.py` | API FastAPI (clasificar, historial y revisión humana) |
| `backend/app/db.py` | Historial con SQLAlchemy (SQLite o PostgreSQL) |
| `frontend/src/App.jsx` | Navegación, rol activo y conexión con la API |
| `frontend/src/pages/` | Una página por menú |
| `frontend/src/components/` | Menú, formulario, resultado, bandeja y detalle del ticket |
| `frontend/src/roles.js` | Qué menús ve cada rol |
| `frontend/src/datos.js` | Categorías, ejemplos y validación del JSON que se carga |
| `frontend/src/pages/PasoAPaso.jsx` | Muestra lo que hizo cada pieza con un ticket (`POST /recorrido`) |
| `frontend/src/api.js` | Llamadas del frontend al backend |

## Modo de IA: simulación local

No hay API key, así que se usa el modo **simulación local** del reto:

- `ClasificadorReglas`: palabras clave (lo usa `clasificar.py`).
- `ClasificadorRespuestasGuardadas`: devuelve respuestas de `backend/simulacion/respuestas.json`,
  cada una marcada con su `origen` (lo usa la API; si no conoce el texto, usa las reglas):
  - `"chat"`: respuesta **real** de un chat de IA ante un ticket ficticio. Es **válida**.
  - `"preparada"`: respuesta **inventada para probar** el código. Es **inválida** y el validador la rechaza.
- `ClasificadorRoto`: falla a propósito (salida inválida o excepción).

Todos pasan por el **mismo validador**. Detalle del uso de IA en [`docs/REGISTRO_IA.md`](docs/REGISTRO_IA.md).

## Pruebas

```bash
cd backend
python -m pytest -v
```

| # | Caso del reto | Entrada | Salida esperada |
|---|---|---|---|
| 1 | Solicitud clara | T03: *"…se cierra… cajas paradas y no hay otra forma…"* | `falla_tecnica`, `alta`, `revision: false` |
| 2 | Solicitud ambigua | T04: *"…me sale un aviso y no me deja avanzar"* | `otro`, `normal`, `revision: true` |
| 3 | Texto vacío | T05: `"   "` | `otro`, `normal`, `revision: true`, **sin llamar al clasificador** |
| 4 | Fallo del clasificador | Lote de 2 tickets con `ClasificadorRoto` | Ambos en revisión, mismo orden, ninguno perdido |
| + | API | `POST /clasificar` y `GET /historial` con base de datos temporal | Un resultado por ticket en orden; queda guardado |
| + | Revisión humana | `PATCH /historial/{registro}` con datos válidos, inválidos e inexistentes | Se guarda la decisión; responde 422 o 404 si no corresponde |
| + | Respuestas guardadas | Respuesta del chat y respuesta preparada | La del chat se acepta; la preparada se rechaza |

## Decisión técnica: el validador separado del clasificador

El procesador solo conoce el método `clasificar(texto)`, y **toda** respuesta pasa por `validador.py`.

**Razón:** una IA (real o simulada) se puede equivocar: categorías inventadas, `"false"` como texto,
motivos vacíos o caídas del servicio. Al no confiar ciegamente en el clasificador, un error afecta
solo a ese ticket, que va a revisión humana. Además, conectar un modelo real es agregar
un clasificador nuevo, sin tocar el procesador ni el validador.

Más decisiones en [`docs/DECISIONES.md`](docs/DECISIONES.md).

## Mejora que priorizaría: conectar un modelo de IA real

Las reglas solo buscan palabras y no entienden el contexto. Ejemplo verificado: ante
*"la impresora de facturas no imprime… no tenemos otra impresora"*, las reglas responden
`facturacion` / `normal` (incorrecto), mientras que el chat de IA respondió `falla_tecnica` / `alta` (correcto).

La mejora es un `ClasificadorIA` que lea la clave desde una variable de entorno, con las reglas
como respaldo cuando no haya credenciales.

## Documentación
- [`docs/REGISTRO_IA.md`](docs/REGISTRO_IA.md): qué le pedí a la IA, qué conservé o ajusté y cómo lo verifiqué.
- [`docs/DECISIONES.md`](docs/DECISIONES.md): decisiones técnicas y su razón.
- [`docs/GUIA_DE_ESTUDIO.md`](docs/GUIA_DE_ESTUDIO.md): explicación del proyecto paso a paso.
