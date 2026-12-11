# Registro de uso de IA

Usé **Claude** como asistente de desarrollo y un **chat de IA** para obtener una respuesta real de clasificación.
Las decisiones de alcance, tecnologías y diseño fueron mías; la IA propuso y yo validé cada propuesta
contra las reglas del reto, las pruebas y la ejecución real.

Formato de cada entrada: qué pedí → qué propuso → qué conservé, ajusté o descarté → cómo lo verifiqué.

## 1. Análisis del enunciado
- **Pedí:** un análisis del PDF y de `tickets.json`: entregables, restricciones y criterios de evaluación.
- **Propuso:** un resultado esperado por ticket.
- **Conservé:** la tabla como oráculo de pruebas (T01 `acceso/normal` porque tiene alternativa; T03 `alta`;
  T04 ambiguo; T05 vacío; T06 `otro` sin revisión).
- **Verifiqué:** cada caso contra las reglas del PDF, una por una.

## 2. Alcance y tecnologías
- **Propuso:** limitarse a un script en Python, ya que el reto no exige interfaz ni base de datos.
- **Ajusté:** con autorización del líder técnico elegí Python + React + base de datos, pero construí primero el
  núcleo evaluado (clasificación, validación y pruebas) y dejé la API y la interfaz como capas sobre ese núcleo.
- **Base de datos:** descarté exigir PostgreSQL local y elegí SQLite por defecto con SQLAlchemy, de modo que pasar a
  PostgreSQL sea solo cambiar `DATABASE_URL` (decisión D3).

## 3. Respuesta real de un chat ante un ticket ficticio
- **Pedí** (chat nuevo, sin contexto): clasificar en JSON
  *"Desde esta mañana la impresora de facturas no imprime y no podemos entregar ninguna factura a los clientes. No tenemos otra impresora."*
  Elegí este ticket porque contiene una trampa: menciona "facturas", pero el problema es del equipo.
- **Respondió:** `falla_tecnica`, `alta`, `revision: false`.
- **Verifiqué de tres formas:**
  1. El validador la acepta (las 4 reglas se cumplen).
  2. Según las reglas del reto es correcta: falla del equipo, operación detenida y sin alternativa.
  3. Mi clasificador por reglas responde `facturacion` / `normal`, que es incorrecto: solo busca palabras.
- **Conservé:** la respuesta tal cual en `backend/simulacion/respuestas.json` (`"origen": "chat"`).
  Solo limpié caracteres de formato que se agregaron al pegarla.
- **Conclusión:** la debilidad de las reglas es la base de mi mejora prioritaria (modelo real con las reglas como respaldo).

## 4. Interfaz web
- **Pedí** a otra sesión de IA mejorar la interfaz. Propuso una interfaz con roles de usuario (Cliente, Agente, Líder),
  una bandeja de revisión, la decisión humana en la API y límites de seguridad.
- **Conservé:** la bandeja, el detalle del ticket, la decisión humana (`PATCH /historial/{registro}`), la comparación
  de los casos del reto y los límites de entrada, con sus pruebas.
- **Ajusté:** la decisión humana validaba contra una lista de categorías duplicada; la cambié para usar `esquema.py`,
  la misma fuente que usa el validador.
- **Descarté:** los roles de usuario. Al usar la interfaz comprobé que ocultaban páginas y no seguían el flujo del
  programa. La reorganicé en 5 páginas en el orden del flujo y agregué la página Paso a paso (decisión D5).
- **Verifiqué:** recorrí las 5 páginas en el navegador: 6 de 6 casos correctos; al clasificar los 6 tickets, la bandeja
  mostró T04 y T05; al resolver uno, salió de revisión. Las 20 pruebas pasan.

## 5. Visualización del flujo
- **Pedí:** que la interfaz mostrara qué hace cada componente con un ticket.
- **Descarté** la primera versión, que deducía los pasos a partir del texto del motivo: podía mostrar algo distinto
  de lo que realmente ocurrió.
- **Conservé** una versión donde el mismo `procesar_ticket` registra cada paso (`POST /recorrido`), sin duplicar lógica.
- **Verifiqué** con pruebas los cuatro recorridos posibles: ticket claro, texto vacío, respuesta inválida y
  clasificador que no responde.
