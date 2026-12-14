# Registro de uso de IA

## Cómo trabajé con la IA

Usé **Claude** como asistente durante todo el reto, de forma colaborativa: no le pedí que hiciera el proyecto
de una vez, sino que lo construimos por partes y en cada una yo tomaba la decisión.

1. **Entender el reto.** Empecé pidiéndole que analizara el enunciado y `tickets.json` conmigo: qué se pide,
   qué se entrega y qué se evalúa. Con eso armé una tabla con el resultado esperado de cada ticket, que después
   usé como base de las pruebas.
2. **Entender el tema antes de programar.** Le pedí explicaciones del flujo (texto vacío → clasificador →
   validador → resultado) y de los conceptos de Python que necesitaba. Las comprobaba respondiendo casos concretos,
   por ejemplo a dónde va el ticket T04 y por qué, antes de pasar al código.
3. **Decidir el alcance.** La IA propuso limitarse a un script. Con autorización del líder técnico decidí agregar
   API, base de datos e interfaz, pero construyendo primero el núcleo que se evalúa.
4. **Construir y verificar por partes.** Cada componente se probó antes de seguir: pruebas automáticas, ejecución
   del script y revisión de la interfaz en el navegador.
5. **Corregir lo que no funcionaba.** Cuando una propuesta no servía, la cambié. Por ejemplo, una versión de la
   interfaz con roles de usuario hacía difícil seguir el flujo, y otra tenía páginas pensadas para aprender más
   que para usar el sistema; la dejé en tres páginas que cubren lo que pide el reto.

## Intercambio documentado: respuesta real de un chat de IA

- **Qué pedí:** en un chat de IA nuevo, sin contexto, que clasificara en JSON este ticket ficticio:
  *"Desde esta mañana la impresora de facturas no imprime y no podemos entregar ninguna factura a los clientes.
  No tenemos otra impresora."* Lo elegí porque tiene una trampa: dice "facturas", pero el problema es del equipo.
- **Qué respondió:** `falla_tecnica`, prioridad `alta`, `revision: false`.
- **Cómo lo verifiqué:**
  1. La pasé por mi validador, y cumple las 4 reglas del contrato.
  2. La comparé con las reglas del reto: es una falla del equipo, la operación está detenida y no hay alternativa,
     así que es correcta.
  3. La comparé con mi clasificador por reglas, que responde `facturacion` / `normal`. Ese resultado es incorrecto,
     porque las reglas solo buscan palabras y no entienden el contexto.
- **Qué conservé:** la respuesta tal cual, en `backend/simulacion/respuestas.json` con `"origen": "chat"`.
  Junto a ella dejé una respuesta inválida preparada por mí (`"origen": "preparada"`) para demostrar que el
  validador la rechaza.
- **Qué aprendí:** la IA acertó donde mis reglas fallaron. Esa es la razón de mi mejora prioritaria: conectar un
  modelo real, manteniendo siempre el validador, porque la IA también se puede equivocar.

## Qué conservé, ajusté y descarté de las propuestas

| Propuesta de la IA | Mi decisión |
|---|---|
| Hacer solo un script | **Ajusté:** script + API + interfaz, con el núcleo primero |
| PostgreSQL como base de datos | **Ajusté:** SQLite por defecto y PostgreSQL por configuración, para que se ejecute sin instalar nada |
| Validador separado del clasificador | **Conservé:** es la decisión técnica principal del proyecto |
| Interfaz con roles de usuario y páginas didácticas | **Descarté:** la dejé en Clasificar, Revisión humana e Historial |
| Mostrar los pasos deduciéndolos del motivo | **Descarté:** la interfaz muestra solo el resultado final y el motivo que da el backend |
