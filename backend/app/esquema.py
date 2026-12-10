"""Las reglas del "contrato" de salida: qué valores están permitidos.

Están en un solo lugar para que el validador y el clasificador usen exactamente
los mismos valores. Si mañana se agrega una categoría, se cambia solo aquí.
"""

CATEGORIAS = {"acceso", "facturacion", "falla_tecnica", "otro"}
PRIORIDADES = {"alta", "normal"}


def resultado_revision(ticket_id: str, motivo: str) -> dict:
    """Resultado de seguridad: cuando algo no está claro o falla, lo revisa una persona."""
    return {
        "id": ticket_id,
        "categoria": "otro",
        "prioridad": "normal",
        "revision": True,
        "motivo": motivo,
    }
