"""API local. Ejecutar desde backend/:  uvicorn app.api:app --reload
Documentación interactiva en http://localhost:8000/docs
"""

from pathlib import Path
from typing import Annotated

from fastapi import Body, FastAPI, HTTPException, Path as Ruta, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from pydantic import BaseModel, BeforeValidator, Field, field_validator

from app import db
from app.clasificadores import ClasificadorRespuestasGuardadas
from app.esquema import CATEGORIAS, PRIORIDADES
from app.procesador import procesar_lote

RESPUESTAS = Path(__file__).parent.parent / "simulacion" / "respuestas.json"


def limpiar(valor):
    """Reemplaza caracteres Unicode sueltos, que no se pueden guardar ni devolver."""
    return valor.encode("utf-8", "replace").decode("utf-8") if isinstance(valor, str) else valor


Limpio = BeforeValidator(limpiar)
# Un texto null se trata como vacío: el ticket va a revisión humana en vez de tumbar la petición.
TextoLimpio = BeforeValidator(lambda valor: "" if valor is None else limpiar(valor))


class Ticket(BaseModel):
    id: Annotated[str, Limpio, Field(min_length=1, max_length=50)]
    texto: Annotated[str, TextoLimpio, Field(max_length=5000)] = ""


class Decision(BaseModel):
    """Lo que decide una persona. Se valida contra el mismo reglamento (esquema.py) que el clasificador."""

    categoria: str
    prioridad: str

    @field_validator("categoria")
    @classmethod
    def categoria_permitida(cls, valor):
        if valor not in CATEGORIAS:
            raise ValueError(f"categoría no permitida: {valor!r}")
        return valor

    @field_validator("prioridad")
    @classmethod
    def prioridad_permitida(cls, valor):
        if valor not in PRIORIDADES:
            raise ValueError(f"prioridad no permitida: {valor!r}")
        return valor


app = FastAPI(title="Clasificador de soporte")
# Permite que el frontend (React, en otro puerto) llame a esta API.
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
                   allow_methods=["GET", "POST", "PATCH"], allow_headers=["Content-Type"])
# La API es local: rechaza peticiones que lleguen con el nombre de otro dominio.
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1"])

db.crear_tablas()
clasificador = ClasificadorRespuestasGuardadas(RESPUESTAS)


@app.post("/clasificar")
def clasificar(tickets: Annotated[list[Ticket], Body(min_length=1, max_length=200)], guardar: bool = True) -> list[dict]:
    entrada = [t.model_dump() for t in tickets]
    resultados = procesar_lote(entrada, clasificador)
    if guardar:
        db.guardar(entrada, resultados)
    return resultados


@app.get("/historial")
def ver_historial(limite: Annotated[int, Query(ge=1, le=200)] = 50) -> list[dict]:
    return db.historial(limite)


@app.patch("/historial/{registro}", status_code=204)
def resolver_revision(registro: Annotated[int, Ruta(ge=1, le=2**31 - 1)], decision: Decision) -> None:
    if not db.resolver(registro, decision.categoria, decision.prioridad):
        raise HTTPException(status_code=404, detail="El ticket no existe o ya fue revisado.")
