# Registro de uso de IA

Para cada intercambio: qué pedí, qué propuso la IA, qué conservé / ajusté / descarté, y cómo lo verifiqué.

## Intercambio 1: entender el reto
- **Pedí:** leer el enunciado y `tickets.json`, y explicarme qué piden y qué evalúan.
- **Propuso:** resultado esperado por ticket (T01 acceso/normal por tener alternativa, T03 alta, T04 ambiguo, T05 vacío, T06 otro sin revisión).
- **Decidí:** conservar la tabla como "respuestas esperadas" para las pruebas.
- **Verifiqué:** comparando cada ticket contra las reglas del PDF, una por una.

## Intercambio 2: alcance
- **Propuso:** hacer solo un script en Python porque el reto no pide frontend ni base de datos.
- **Ajusté:** el líder técnico autorizó libertad de tecnologías; elegí Python + React + base de datos, pero construyendo primero el núcleo que se evalúa.

## Intercambio 3: respuesta real de un chat ante un ticket ficticio
- **Pedí** (chat nuevo, sin contexto): clasificar en JSON el ticket ficticio
  *"Desde esta mañana la impresora de facturas no imprime y no podemos entregar ninguna factura a los clientes. No tenemos otra impresora."*
- **Respondió:** `falla_tecnica`, `alta`, `revision: false`, motivo: "La impresora de facturas está fuera de servicio…".
- **Verifiqué:**
  1. La pasé por `validador.py`: **la acepta** (categoría y prioridad permitidas, booleano real, motivo con texto).
  2. La comparé con las reglas del reto: es correcta. La palabra "facturas" es una trampa; el problema real es el equipo (falla técnica), la operación está detenida y no hay alternativa (alta).
  3. La comparé con mi clasificador de reglas: **se equivoca** (`facturacion`, `normal`), porque solo busca palabras clave.
- **Conservé:** la respuesta tal cual, en `backend/simulacion/respuestas.json` con `"origen": "chat"`.
- **Ajusté:** al pegarla venía con caracteres de formato (`\` y `&#x20;`); los limpié sin cambiar su contenido.
- **Preparé además** una salida fallida (`"origen": "preparada"`) para demostrar que el validador la rechaza.
- **Aprendizaje:** las reglas por palabras clave son predecibles pero no entienden contexto. Es la principal mejora pendiente.
