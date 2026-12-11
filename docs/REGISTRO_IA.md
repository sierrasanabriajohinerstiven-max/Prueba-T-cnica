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

## Intercambio 4: mejorar el frontend con otra sesión de IA
- **Pedí** (en otro chat, con acceso al repositorio): "mejora el frontend".
- **Propuso:** un sitio con menú y tres roles de práctica (Cliente, Agente de soporte, Líder técnico),
  una página de Pruebas que compara los 6 casos del reto, y en la API: guardar la decisión de una persona
  (`PATCH /historial/{registro}`), modo de prueba sin guardar (`?guardar=false`) y límites de seguridad.
- **Conservé:** todo el diseño, los roles y las mejoras de seguridad de la API, con sus pruebas.
- **Ajusté** (en esta sesión, que conoce las reglas del proyecto):
  - La decisión humana se validaba con una lista de categorías escrita aparte. La cambié para usar
    `esquema.py`, el mismo reglamento del validador: las categorías permitidas viven en un solo lugar.
  - CORS acepta también `127.0.0.1:5173`, no solo `localhost:5173`.
- **Verifiqué:**
  1. Las 14 pruebas automáticas pasan (más 1 nueva para el ajuste: 15).
  2. Recorrí la página con los tres roles en un navegador: el Cliente crea un ticket ambiguo, el Agente lo ve
     en "Por revisar" y lo asigna, y el Líder lo ve en el Resumen. Sin errores en la consola.
  3. En "Pruebas → Casos del reto" la página muestra **6 de 6 casos correctos**.
  4. El ejemplo "Fallo simulado" muestra que el validador rechaza la respuesta preparada y el ticket va a una persona.

## Intercambio 5: simplificar el frontend
- **Problema:** al usar la versión con roles (Cliente, Agente, Líder) me perdí: "rol" ya significaba las piezas
  del programa, había que elegir un rol para ver cada página y nada seguía el orden de la explicación.
- **Pedí:** arreglarlo para que se parezca a lo que estudié.
- **Decidí:** quitar los roles y dejar 5 páginas numeradas en el orden del flujo, cada una con un recuadro
  «En clase lo vimos así». Se conservó la parte útil del otro chat (bandeja, detalle, revisión humana, casos del reto).
- **Verifiqué:** recorrí las 5 páginas en orden en el navegador: 6 de 6 casos correctos; al clasificar los 6 tickets,
  la página 4 mostró 2 por revisar (T04 y T05); al decidir uno quedó 1. Sin errores en la consola. 20 pruebas en verde.
