"""Pruebas de la API con una base de datos temporal (no toca soporte.db)."""

import os
import tempfile

os.environ["DATABASE_URL"] = f"sqlite:///{tempfile.mkdtemp()}/prueba.db"

from fastapi.testclient import TestClient  # noqa: E402

from app.api import app  # noqa: E402

cliente = TestClient(app, base_url="http://localhost")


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


def test_no_se_puede_resolver_dos_veces():
    decision = {"categoria": "acceso", "prioridad": "normal"}
    cliente.post("/clasificar", json=[{"id": "R2", "texto": "Me sale un aviso raro."}])
    ruta = f"/historial/{cliente.get('/historial').json()[0]['registro']}"

    assert cliente.patch(ruta, json=decision).status_code == 204
    assert cliente.patch(ruta, json=decision).status_code == 404


def test_modo_prueba_no_guarda():
    antes = cliente.get("/historial?limite=200").json()

    respuesta = cliente.post("/clasificar?guardar=false", json=[{"id": "P1", "texto": "hola"}])

    assert respuesta.status_code == 200
    assert cliente.get("/historial?limite=200").json() == antes


def test_rechaza_entradas_fuera_de_limites():
    decision = {"categoria": "acceso", "prioridad": "normal"}

    assert cliente.post("/clasificar", json=[{"id": "L1", "texto": "x" * 5001}]).status_code == 422
    assert cliente.post("/clasificar", json=[{"id": "L", "texto": "x"}] * 201).status_code == 422
    assert cliente.get("/historial?limite=-1").status_code == 422
    assert cliente.patch(f"/historial/{10**30}", json=decision).status_code == 422


def test_unicode_invalido_no_tumba_la_api():
    cuerpo = '[{"id": "U1", "texto": "hola \\ud800"}]'

    respuesta = cliente.post("/clasificar", content=cuerpo, headers={"Content-Type": "application/json"})

    assert respuesta.status_code == 200


def test_rechaza_otros_dominios():
    assert cliente.get("/historial", headers={"Host": "otro.example"}).status_code == 400


def test_decision_humana_usa_el_mismo_reglamento():
    decision = {"categoria": "acceso", "prioridad": "urgentisima"}

    assert cliente.patch("/historial/1", json=decision).status_code == 422


def piezas(respuesta):
    return [(p["pieza"], p["estado"]) for p in respuesta.json()["pasos"]]


def test_recorrido_de_un_ticket_claro():
    respuesta = cliente.post("/recorrido", json={"texto": "Me llegaron dos facturas por la misma compra."})

    assert piezas(respuesta) == [("vacio", "ok"), ("clasificador", "ok"), ("validador", "ok"), ("resultado", "ok")]
    assert all(p["ok"] for p in respuesta.json()["pasos"][2]["puntos"])


def test_recorrido_vacio_no_llama_al_clasificador():
    respuesta = cliente.post("/recorrido", json={"texto": "   "})

    assert piezas(respuesta) == [("vacio", "alerta"), ("clasificador", "omitido"),
                                 ("validador", "omitido"), ("resultado", "alerta")]


def test_recorrido_muestra_que_punto_rechaza_el_validador():
    respuesta = cliente.post("/recorrido", json={"texto": "hola", "clasificador": "roto_invalida"})

    validador = respuesta.json()["pasos"][2]
    assert validador["estado"] == "alerta"
    assert [p["ok"] for p in validador["puntos"]] == [False, False, False, False]


def test_recorrido_con_clasificador_que_no_responde():
    respuesta = cliente.post("/recorrido", json={"texto": "hola", "clasificador": "roto_error"})

    assert piezas(respuesta) == [("vacio", "ok"), ("clasificador", "alerta"),
                                 ("validador", "omitido"), ("resultado", "alerta")]


def test_recorrido_no_guarda_en_el_historial():
    antes = cliente.get("/historial?limite=200").json()

    cliente.post("/recorrido", json={"texto": "No puedo iniciar sesión."})

    assert cliente.get("/historial?limite=200").json() == antes
