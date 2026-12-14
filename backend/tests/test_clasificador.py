"""Las 4 pruebas mínimas del reto. Ejecutar desde backend/:  python -m pytest -v"""

from app.clasificadores import ClasificadorReglas, ClasificadorRoto
from app.procesador import procesar_lote, procesar_ticket


# Prueba 1: una solicitud clara con categoría y prioridad esperadas.
def test_solicitud_clara():
    ticket = {"id": "T03", "texto": "El sistema de ventas se cierra al confirmar cualquier pedido. "
                                    "Tenemos todas las cajas paradas y no hay otra forma de registrar pedidos."}

    resultado = procesar_ticket(ticket, ClasificadorReglas())

    assert resultado["categoria"] == "falla_tecnica"
    assert resultado["prioridad"] == "alta"
    assert resultado["revision"] is False


# Prueba 2: una solicitud ambigua queda en revisión.
def test_solicitud_ambigua_queda_en_revision():
    ticket = {"id": "T04", "texto": "Desde el cambio de ayer me sale un aviso y no me deja avanzar."}

    resultado = procesar_ticket(ticket, ClasificadorReglas())

    assert resultado["categoria"] == "otro"
    assert resultado["revision"] is True


# Prueba 3: el texto vacío se resuelve ANTES del clasificador.
class ClasificadorEspia:
    """Anota si alguien lo llamó. Así comprobamos que el vacío no llega al clasificador."""

    def __init__(self):
        self.fue_llamado = False

    def clasificar(self, texto):
        self.fue_llamado = True
        return {}


def test_texto_vacio_no_llega_al_clasificador():
    espia = ClasificadorEspia()

    resultado = procesar_ticket({"id": "T05", "texto": "   "}, espia)

    assert espia.fue_llamado is False
    assert resultado["revision"] is True
    assert resultado["categoria"] == "otro"


# Prueba 4: un fallo del clasificador no detiene el lote.
def test_fallo_del_clasificador_no_detiene_el_lote():
    tickets = [{"id": "A", "texto": "hola"}, {"id": "B", "texto": "otro mensaje"}]

    for modo in ("invalida", "error"):  # salida con valores no permitidos, y excepción
        resultados = procesar_lote(tickets, ClasificadorRoto(modo))

        assert [r["id"] for r in resultados] == ["A", "B"]  # ninguno se perdió, mismo orden
        assert all(r["revision"] is True for r in resultados)


# Extra: las respuestas guardadas pasan por el mismo validador.
def test_respuestas_guardadas_valida_y_fallida():
    from pathlib import Path
    from app.clasificadores import ClasificadorRespuestasGuardadas

    ruta = Path(__file__).parent.parent / "simulacion" / "respuestas.json"
    clasificador = ClasificadorRespuestasGuardadas(ruta)
    tickets = [
        {"id": "C1", "texto": "Desde esta mañana la impresora de facturas no imprime y no podemos "
                              "entregar ninguna factura a los clientes. No tenemos otra impresora."},
        {"id": "P1", "texto": "No me carga la página de reportes desde el lunes."},
    ]

    chat, preparada = procesar_lote(tickets, clasificador)

    assert chat["categoria"] == "falla_tecnica" and chat["prioridad"] == "alta"  # del chat: válida
    assert preparada["revision"] is True                                          # preparada: rechazada
    assert "Fallo del clasificador" in preparada["motivo"]


# Extra: mensajes nuevos escritos de otra forma (plural, pasado, sin tildes).
import pytest


@pytest.mark.parametrize("texto, categoria", [
    ("Me cobraron dos veces", "facturacion"),
    ("No me llegó la factura del mes", "facturacion"),
    ("Se cayó el sistema pero puedo usar el celular", "falla_tecnica"),
    ("Olvide mi contrasena", "acceso"),
])
def test_mensajes_nuevos(texto, categoria):
    resultado = procesar_ticket({"id": "N", "texto": texto}, ClasificadorReglas())

    assert resultado["categoria"] == categoria
    assert resultado["prioridad"] == "normal"
    assert resultado["revision"] is False


# Extra: datos de entrada mal formados no detienen el lote.
def test_entrada_mal_formada_no_detiene_el_lote():
    tickets = [
        {"id": "A", "texto": 123},              # el texto no es texto
        "hola",                                 # el ticket no es un objeto
        {"id": "B", "texto": "Me cobraron dos veces"},
    ]

    resultados = procesar_lote(tickets, ClasificadorReglas())

    assert len(resultados) == 3
    assert resultados[0]["id"] == "A" and resultados[0]["revision"] is True
    assert resultados[1]["id"] is None and resultados[1]["revision"] is True
    assert resultados[2]["categoria"] == "facturacion"  # el resto del lote sigue


# Extra: el motivo se basa en el mensaje y explica la prioridad alta.
def test_motivo_basado_en_el_mensaje():
    clasificador = ClasificadorReglas()

    cobro = procesar_ticket({"id": "M1", "texto": "Me cobraron dos veces"}, clasificador)
    sesion = procesar_ticket({"id": "M2", "texto": "No puedo iniciar sesión"}, clasificador)
    caida = procesar_ticket({"id": "M3", "texto": "El sistema se cierra, las cajas están paradas "
                                                  "y no hay otra forma de vender."}, clasificador)

    assert "«cobraron»" in cobro["motivo"]
    assert "«iniciar sesión»" in sesion["motivo"]  # con la tilde original del mensaje
    assert "«se cierra»" in caida["motivo"] and "detenida" in caida["motivo"]
