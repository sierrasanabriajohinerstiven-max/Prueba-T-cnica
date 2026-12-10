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
