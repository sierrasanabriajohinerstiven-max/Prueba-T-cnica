# Guía de estudio del proyecto

Esta guía crece con cada paso. Cada sección explica **qué hace**, **cómo se conecta** con lo demás
y trae **preguntas de repaso** como las que podría hacer el líder técnico.

## El flujo completo (mapa mental)

```
tickets.json / React
        │
        ▼
  API (FastAPI)
        │
        ▼
 ¿texto vacío? ──sí──► otro / normal / revision=true  (no se llama a la IA)
        │ no
        ▼
  clasificador (simulado)
        │
        ▼
  validador ──inválido o error──► otro / normal / revision=true
        │ válido
        ▼
  resultado ──► se guarda en la base de datos ──► se devuelve en orden
```

## Paso 1: estructura del repositorio
- `data/`: los datos de entrada; se separan del código.
- `backend/` y `frontend/`: cada parte tiene su carpeta y se puede ejecutar por separado.
- `docs/`: el razonamiento detrás del código. Esto es lo que demuestra el método de trabajo.

**Preguntas de repaso**
1. ¿Por qué el texto vacío se revisa *antes* del clasificador?
2. ¿Qué pasa con el resto del lote si un ticket falla?

**Respuestas**
1. El texto vacío **no se descarta**: sale en la salida como `otro / normal / revision=true` con su motivo.
   Se resuelve antes del clasificador porque no hay nada que clasificar, se ahorra costo y es predecible.
   Ojo: `"   "` no es `""`, pero `texto.strip()` lo deja vacío.
2. Cada ticket se procesa dentro de su propio `try/except`. Si uno falla, solo ese queda en revisión
   y el lote sigue. Nunca se pierde un ticket: siempre hay un resultado por ticket, en el mismo orden.

---

## Roles sin confusión

| Paso | Nombre real | Su única pregunta | ¿Quién? |
|---|---|---|---|
| 1 | Revisión de vacío | ¿Hay texto? | Programa (`procesador.py`) |
| 2 | Clasificador | ¿Qué categoría y qué prioridad? | Programa (`clasificadores.py`) |
| 3 | Validador | ¿La respuesta del paso 2 está bien escrita? | Programa (`validador.py`) |
| — | Revisión humana | Esto no está claro, ¿qué hago? | **Persona** (fuera del programa) |

- El **clasificador decide** (categoría y prioridad). El **validador solo revisa**, como un profesor que corrige un examen.
- Orden: **Vacío → Clasificar → Validar → Siguiente**.

---

## Simulacro de entrevista: respuestas modelo

### 1. ¿Qué hace tu programa?
> Lee tickets de soporte y sugiere a qué área va cada uno, con qué prioridad y si necesita revisión humana.
> 1) Si el texto está vacío, va a revisión sin llamar al clasificador.
> 2) Si tiene texto, el clasificador decide la categoría y la prioridad.
> 3) El validador revisa esa respuesta; si es inválida o el clasificador falla, va a revisión humana.
> 4) Cada ticket se procesa por separado: si uno falla, el lote sigue y se conserva el orden.

### 2. Explica `procesar_ticket`
> Primero revisa si el texto está vacío. Si no lo está, `validar(clasificador.clasificar(texto))`
> se lee de adentro hacia afuera: primero clasifica y luego valida. Todo está dentro de un `try`:
> si algo falla, el `except` manda solo ese ticket a revisión humana y el lote sigue.

### 3. ¿Cómo verificaste una respuesta de la IA?
> Le di a un chat un ticket inventado con una trampa: "la impresora de facturas no imprime y no tenemos otra impresora".
> Respondió `falla_tecnica` y `alta`. Lo verifiqué de tres formas:
> 1) mi validador la aceptó;
> 2) según las reglas del reto es correcta (falla del equipo, detenido, sin alternativa);
> 3) mi clasificador de reglas dijo `facturacion`, porque solo busca palabras y no entiende el contexto.
> Por eso mi mejora prioritaria es conectar una IA real, sin quitar el validador, porque la IA también se puede equivocar.

### 4. Cambio pequeño: "si dice URGENTE, prioridad alta"
Truco: **Regla → Ejemplo → Consecuencia → Qué haría.**
> No lo haría directamente: la prioridad alta exige operación detenida **y** sin alternativa.
> Si el cliente de T01 escribe "URGENTE: no puedo iniciar sesión", saldría alta aunque sigue atendiendo desde la caja,
> y le quitaríamos prioridad a quien sí está detenido (T03). Primero preguntaría al equipo por qué lo necesita;
> si se aprueba, agregaría antes una prueba con el caso de T01 para ver qué se rompe.

---

## El frontend nuevo: roles de práctica

Ojo: estos "roles" son **personas que usan la página**. No confundir con las piezas del programa
(clasificador, validador…). La cocina sigue igual; solo cambió el salón.

| Rol en la página | Qué hace | Qué pieza del backend usa |
|---|---|---|
| **Cliente** | Escribe su problema (Crear ticket) y ve en qué va (Mis tickets) | `POST /clasificar` → el flujo completo |
| **Agente de soporte** | Abre los tickets **Por revisar** y decide el área | `PATCH /historial/{registro}`: es la **revisión humana** hecha pantalla |
| **Líder técnico** | Ve cifras en el **Resumen** | `GET /historial` |
| Agente y Líder | **Pruebas**: compara los 6 casos del reto y muestra "Cómo se decidió" | `POST /clasificar?guardar=false` (no guarda nada) |

**Idea clave para la entrevista:** el `revision: true` del reto ahora tiene un lugar real: la bandeja
"Por revisar". Una persona decide, y su decisión pasa por el **mismo reglamento** (`esquema.py`)
que usa el validador.

**Los roles no son seguridad:** no hay contraseñas; solo cambian los menús. Por eso es solo para uso local
(decisión D5). Si te preguntan "¿cómo lo harías seguro?": inicio de sesión y permisos verificados en la API.

**Preguntas de repaso**
1. En "Pruebas", el paso "Validador: No aprobó la respuesta" aparece con el ejemplo "Fallo simulado". ¿Por qué?
2. ¿Por qué el modo de prueba usa `guardar=false`?
3. Si alguien cambia el rol a "Líder" en la página, ¿puede la API impedirle asignar tickets? ¿Por qué?

---

## Página "Paso a paso": ver cada movimiento

Menú **Paso a paso** (en los tres roles). Escribes un mensaje y ves una tarjeta por pieza, en orden:

| # | Pieza | Archivo | Qué te muestra |
|---|---|---|---|
| 1 | Revisión de vacío | `procesador.py` | Si tiene texto o va directo a revisión |
| 2 | Clasificador | `clasificadores.py` | El JSON **crudo** que respondió, antes de revisarlo |
| 3 | Validador | `validador.py` | Los **4 puntos**, cada uno con ✓ o ✗ y el porqué |
| 4 | Resultado | `procesador.py` | El JSON final y si va al área o a una persona |

No es una animación inventada: el backend (`POST /recorrido`) ejecuta el **mismo** `procesar_ticket`
de siempre y cada pieza anota lo que hizo.

**Recorridos para practicar**

| Ejemplo / clasificador | 1 Vacío | 2 Clasificador | 3 Validador | 4 Resultado |
|---|---|---|---|---|
| Claro y urgente | ✓ | ✓ | ✓ los 4 puntos | Área (falla técnica, alta) |
| Vacío | ⚠ vacío | No se usó | No se usó | Revisión humana |
| Respuesta inválida | ✓ | ✓ responde `"urgente"` | ⚠ 3 puntos fallan | Revisión humana |
| Roto: no responde | ✓ | ⚠ error | No se usó | Revisión humana |

**Preguntas de repaso**
1. Con "Vacío", ¿por qué las tarjetas 2 y 3 dicen "No se usó"?
2. Con "Respuesta inválida", ¿cuál de los 4 puntos sí pasa? ¿Por qué igual se rechaza?
3. Con "Roto: no responde", ¿por qué el validador no se usa?
