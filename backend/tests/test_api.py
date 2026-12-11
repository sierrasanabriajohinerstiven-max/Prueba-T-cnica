"""Pruebas de la API con una base de datos temporal (no toca soporte.db)."""

import os
import tempfile

os.environ["DATABASE_URL"] = f"sqlite:///{tempfile.mkdtemp()}/prueba.db"

from fastapi.testclient import TestClient  # noqa: E402

from app.api import app  # noqa: E402

cliente = TestClient(app)


def test_clasificar_devuelve_un_resultado_por_ticket_en_orden():
    tickets = [{"id": "X1", "texto": "Me cobraron dos veces la factura."}, {"id": "X2", "texto": "  "}]

    respuesta = cliente.post("/clasificar", json=tickets)

    assert respuesta.status_code == 200
    datos = respuesta.json()
    assert [r["id"] for r in datos] == ["X1", "X2"]
    assert datos[0]["categoria"] == "facturacion"
    assert datos[1]["revision"] is True


def test_historial_guarda_lo_clasificado():
    cliente.post("/clasificar", json=[{"id": "H1", "texto": "No puedo iniciar sesión."}])

    historial = cliente.get("/historial").json()

    assert historial[0]["id"] == "H1"
    assert historial[0]["categoria"] == "acceso"


def test_una_persona_resuelve_un_ticket_en_revision():
    cliente.post("/clasificar", json=[{"id": "R1", "texto": "Me sale un aviso raro."}])
    registro = cliente.get("/historial").json()[0]["registro"]

    respuesta = cliente.patch(f"/historial/{registro}", json={"categoria": "acceso", "prioridad": "alta"})

    assert respuesta.status_code == 204
    fila = cliente.get("/historial").json()[0]
    assert (fila["categoria"], fila["prioridad"], fila["revision"]) == ("acceso", "alta", False)


def test_resolver_rechaza_datos_invalidos_y_registros_inexistentes():
    valida = {"categoria": "acceso", "prioridad": "normal"}

    assert cliente.patch("/historial/1", json={**valida, "categoria": "urgente"}).status_code == 422
    assert cliente.patch("/historial/999999", json=valida).status_code == 404
