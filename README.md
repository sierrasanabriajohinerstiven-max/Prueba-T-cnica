# Clasificador de solicitudes de soporte

Prototipo local que sugiere a qué área enviar cada ticket de soporte (`acceso`, `facturacion`,
`falla_tecnica`, `otro`), con qué prioridad, y cuándo necesita revisión humana.
Reto técnico ST&T / Práctica SENA.

## Cómo ejecutar

Requisitos: Python 3.10 o superior.

```bash
cd backend
pip install -r requirements.txt
python clasificar.py ../data/tickets.json            # imprime el resultado
python clasificar.py ../data/tickets.json salida.json  # además lo guarda en un archivo
```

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

## Modo de IA: simulación local

No hay API key, así que se usa el modo **simulación local** del reto:

- `ClasificadorReglas`: palabras clave (es el que usa `clasificar.py`).
- `ClasificadorRespuestasGuardadas`: devuelve respuestas de `backend/simulacion/respuestas.json`,
  cada una marcada con su `origen`:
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
