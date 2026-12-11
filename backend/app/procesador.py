"""Orquesta el flujo de cada ticket: vacío -> clasificador -> validador -> resultado.

Si se pasa una lista en `recorrido`, cada pieza anota ahí lo que hizo. Así la página
la página "Flujo de clasificación" muestra los movimientos reales, no una suposición.
"""

from app.esquema import resultado_revision
from app.validador import revisar, validar


def procesar_ticket(ticket: dict, clasificador, recorrido: list | None = None) -> dict:
    ticket_id = ticket.get("id")
    texto = ticket.get("texto") or ""

    def anotar(pieza, estado, detalle, **datos):
        if recorrido is not None:
            recorrido.append({"pieza": pieza, "estado": estado, "detalle": detalle, **datos})

    def terminar(resultado):
        destino = "Revisión humana: lo decide una persona." if resultado["revision"] else "Va directo al área asignada."
        anotar("resultado", "alerta" if resultado["revision"] else "ok", destino, resultado=resultado)
        return resultado

    # 1. El texto vacío se resuelve ANTES de llamar al clasificador.
    if not texto.strip():
        anotar("vacio", "alerta", "Está vacío o solo tiene espacios: va a revisión sin llamar al clasificador.")
        anotar("clasificador", "omitido", "No se llamó: no hay nada que clasificar.")
        anotar("validador", "omitido", "No se llamó: no hay respuesta que revisar.")
        return terminar(resultado_revision(ticket_id, "El mensaje está vacío o solo contiene espacios."))
    anotar("vacio", "ok", "Tiene texto: pasa al clasificador.")

    # 2 y 3. Clasificar y validar. Cualquier fallo deja SOLO este ticket en revisión.
    try:
        respuesta = clasificador.clasificar(texto)
    except Exception as error:
        anotar("clasificador", "alerta", f"Falló y no respondió: {error}.")
        anotar("validador", "omitido", "No se llamó: el clasificador no entregó respuesta.")
        return terminar(resultado_revision(ticket_id, f"Fallo del clasificador: {error}."))
    anotar("clasificador", "ok", "Respondió con esta propuesta.", respuesta=respuesta)

    try:
        salida = validar(respuesta)
    except Exception as error:
        anotar("validador", "alerta", f"Rechazó la respuesta: {error}.", puntos=revisar(respuesta))
        return terminar(resultado_revision(ticket_id, f"Fallo del clasificador: {error}."))
    anotar("validador", "ok", "Aprobó los 4 puntos.", puntos=revisar(respuesta))

    # El id siempre sale de la entrada, nunca de lo que diga el clasificador.
    return terminar({"id": ticket_id, **salida})


def procesar_lote(tickets: list, clasificador) -> list:
    # Una lista por comprensión conserva el orden original de los tickets.
    return [procesar_ticket(t, clasificador) for t in tickets]
