"""Revisa que la respuesta del clasificador cumpla el contrato antes de usarla.

Nunca confiamos ciegamente en lo que devuelve una IA (real o simulada):
si algo no cumple, se lanza un error y el procesador manda el ticket a revisión.
"""

from app.esquema import CATEGORIAS, PRIORIDADES


class SalidaInvalida(Exception):
    """El clasificador devolvió algo que no cumple el contrato."""


def revisar(salida) -> list[dict]:
    """Los 4 puntos del validador, uno por uno. Cada punto dice si pasó y por qué."""
    if not isinstance(salida, dict):
        return [{"punto": "Es un objeto JSON", "ok": False, "detalle": "la respuesta no es un objeto JSON"}]

    categoria, prioridad = salida.get("categoria"), salida.get("prioridad")
    revision, motivo = salida.get("revision"), salida.get("motivo")
    return [
        {"punto": "Categoría permitida", "ok": categoria in CATEGORIAS,
         "detalle": f"categoría no permitida: {categoria!r}"},
        {"punto": "Prioridad permitida", "ok": prioridad in PRIORIDADES,
         "detalle": f"prioridad no permitida: {prioridad!r}"},
        # isinstance(..., bool) evita aceptar "false" (texto) o 0 en lugar de False.
        {"punto": "Revisión es sí o no (booleano)", "ok": isinstance(revision, bool),
         "detalle": "revision no es booleano"},
        {"punto": "Motivo con texto", "ok": isinstance(motivo, str) and bool(motivo.strip()),
         "detalle": "motivo vacío o ausente"},
    ]


def validar(salida) -> dict:
    # Basta con que UN punto falle para rechazar toda la respuesta.
    for punto in revisar(salida):
        if not punto["ok"]:
            raise SalidaInvalida(punto["detalle"])

    # Devolvemos solo los campos conocidos: si la IA agrega campos extra, se descartan.
    return {
        "categoria": salida["categoria"],
        "prioridad": salida["prioridad"],
        "revision": salida["revision"],
        "motivo": salida["motivo"].strip(),
    }
