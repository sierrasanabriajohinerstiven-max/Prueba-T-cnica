"""Clasificadores intercambiables. Todos tienen el mismo método: clasificar(texto) -> dict.

Como el procesador solo conoce ese método, se puede cambiar la simulación por
una IA real sin tocar el resto del código.
"""

import unicodedata


def normalizar(texto: str) -> str:
    """Minúsculas y sin tildes, para que 'Sesión' y 'sesion' cuenten igual."""
    sin_tildes = unicodedata.normalize("NFD", texto)
    sin_tildes = "".join(c for c in sin_tildes if unicodedata.category(c) != "Mn")
    return sin_tildes.lower()


def fragmento_original(texto: str, clave: str) -> str:
    """Devuelve las palabras del mensaje original donde aparece la clave, tal como las escribió el cliente.

    Ejemplo: la clave "cobr" en "Me cobraron dos veces" devuelve "cobraron".
    """
    normalizado, posiciones = "", []
    for i, letra in enumerate(texto):
        n = normalizar(letra)
        normalizado += n
        posiciones += [i] * len(n)  # a qué letra del original corresponde cada letra normalizada
    inicio = normalizado.find(clave)
    a, b = posiciones[inicio], posiciones[inicio + len(clave) - 1] + 1
    # Completa la palabra hacia los lados: "cobr" -> "cobraron".
    while a > 0 and texto[a - 1].isalnum():
        a -= 1
    while b < len(texto) and texto[b].isalnum():
        b += 1
    return texto[a:b]


class ClasificadorReglas:
    """Simulación local de la IA con palabras clave."""

    PALABRAS = {
        "acceso": ["iniciar sesion", "contrasena", "usuario", "login", "no puedo entrar", "no me deja entrar"],
        # Raíces de palabra: "factur" reconoce factura/facturas/facturación y "cobr" reconoce cobro/cobraron/cobrar.
        "facturacion": ["factur", "cobr", "pago", "reembolso"],
        "falla_tecnica": ["se cierra", "error", "no funciona", "se cae", "se cayo", "caido", "se bloquea",
                          "no carga", "no abre", "no imprime", "detenid"],
    }
    # Pedidos claros que no son de las tres áreas: van a "otro" sin revisión.
    PEDIDO_FUNCIONALIDAD = ["agregar una opcion", "pueden agregar", "nueva funcion", "sugerencia"]

    NOMBRES = {"acceso": "acceso", "facturacion": "facturación", "falla_tecnica": "falla técnica"}

    # Prioridad alta exige las DOS condiciones del reto.
    OPERACION_DETENIDA = ["paradas", "parada", "detenid", "no podemos operar", "todo caido"]
    SIN_ALTERNATIVA = ["no hay otra forma", "sin alternativa", "ninguna otra forma"]

    def clasificar(self, texto: str) -> dict:
        t = normalizar(texto)

        for categoria, palabras in self.PALABRAS.items():
            clave = next((p for p in palabras if p in t), None)
            if clave:
                prioridad = self._prioridad(t)
                motivo = f"Problema de {self.NOMBRES[categoria]}: el mensaje menciona «{fragmento_original(texto, clave)}»."
                if prioridad == "alta":
                    motivo += " Prioridad alta: la operación está detenida y no hay alternativa."
                return {"categoria": categoria, "prioridad": prioridad, "revision": False, "motivo": motivo}

        if any(p in t for p in self.PEDIDO_FUNCIONALIDAD):
            return {
                "categoria": "otro",
                "prioridad": "normal",
                "revision": False,
                "motivo": "Es una solicitud de nueva funcionalidad.",
            }

        # Nada reconocible: es ambiguo y debe revisarlo una persona.
        return {
            "categoria": "otro",
            "prioridad": "normal",
            "revision": True,
            "motivo": "El mensaje es ambiguo: no indica qué falla ni en qué área.",
        }

    def _prioridad(self, t: str) -> str:
        detenida = any(p in t for p in self.OPERACION_DETENIDA)
        sin_alternativa = any(p in t for p in self.SIN_ALTERNATIVA)
        return "alta" if detenida and sin_alternativa else "normal"


class ClasificadorRoto:
    """Simula una IA que falla: sirve para probar que el lote no se cae."""

    def __init__(self, modo: str = "invalida"):
        self.modo = modo

    def clasificar(self, texto: str) -> dict:
        if self.modo == "error":
            raise TimeoutError("el servicio de IA no respondió")
        return {"categoria": "urgente", "prioridad": "maxima"}  # valores no permitidos


class ClasificadorRespuestasGuardadas:
    """Devuelve respuestas guardadas (del chat o preparadas). Si no conoce el texto, usa las reglas.

    Simula una IA real: su salida pasa por el mismo validador que cualquier otra.
    """

    def __init__(self, ruta: str, respaldo=None):
        import json

        with open(ruta, encoding="utf-8") as f:
            self.respuestas = {r["texto"]: r["respuesta"] for r in json.load(f)}
        self.respaldo = respaldo or ClasificadorReglas()

    def clasificar(self, texto: str) -> dict:
        if texto in self.respuestas:
            return self.respuestas[texto]
        return self.respaldo.clasificar(texto)
