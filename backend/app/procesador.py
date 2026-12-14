"""Orquesta el flujo de cada ticket: vacío -> clasificador -> validador -> resultado."""

from app.esquema import resultado_revision
from app.validador import validar


def procesar_ticket(ticket: dict, clasificador) -> dict:
    # 0. Una entrada mal formada va a revisión sin detener el lote.
    if not isinstance(ticket, dict):
        return resultado_revision(None, "El ticket no tiene el formato esperado (un objeto con id y texto).")
    ticket_id = ticket.get("id")
    texto = ticket.get("texto")
    if texto is None:
        texto = ""
    if not isinstance(texto, str):
        return resultado_revision(ticket_id, "El texto del ticket no es un texto válido.")

    # 1. El texto vacío se resuelve ANTES de llamar al clasificador.
    if not texto.strip():
        return resultado_revision(ticket_id, "El mensaje está vacío o solo contiene espacios.")

    # 2 y 3. Clasificar y validar. Cualquier fallo deja SOLO este ticket en revisión.
    try:
        respuesta = clasificador.clasificar(texto)
        salida = validar(respuesta)
    except Exception as error:
        return resultado_revision(ticket_id, f"Fallo del clasificador: {error}.")

    # 4. El id siempre sale de la entrada, nunca de lo que diga el clasificador.
    return {"id": ticket_id, **salida}


def procesar_lote(tickets: list, clasificador) -> list:
    # Una lista por comprensión conserva el orden original de los tickets.
    return [procesar_ticket(t, clasificador) for t in tickets]
