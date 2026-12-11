"""Revisa que la respuesta del clasificador cumpla el contrato antes de usarla.

Nunca confiamos ciegamente en lo que devuelve una IA (real o simulada):
si algo no cumple, se lanza un error y el procesador manda el ticket a revisión.
"""

from app.esquema import CATEGORIAS, PRIORIDADES


class SalidaInvalida(Exception):
    """El clasificador devolvió algo que no cumple el contrato."""


def validar(salida) -> dict:
    # Basta con que UNA regla falle para rechazar toda la respuesta.
    if not isinstance(salida, dict):
        raise SalidaInvalida("la respuesta no es un objeto JSON")
    if salida.get("categoria") not in CATEGORIAS:
        raise SalidaInvalida(f"categoría no permitida: {salida.get('categoria')!r}")
    if salida.get("prioridad") not in PRIORIDADES:
        raise SalidaInvalida(f"prioridad no permitida: {salida.get('prioridad')!r}")
    # isinstance(..., bool) evita aceptar "false" (texto) o 0 en lugar de False.
    if not isinstance(salida.get("revision"), bool):
        raise SalidaInvalida("revision no es booleano")
    motivo = salida.get("motivo")
    if not isinstance(motivo, str) or not motivo.strip():
        raise SalidaInvalida("motivo vacío o ausente")

    # Devolvemos solo los campos conocidos: si la IA agrega campos extra, se descartan.
    return {
        "categoria": salida["categoria"],
        "prioridad": salida["prioridad"],
        "revision": salida["revision"],
        "motivo": motivo.strip(),
    }
