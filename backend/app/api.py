"""API local. Ejecutar desde backend/:  uvicorn app.api:app --reload
Documentación interactiva en http://localhost:8000/docs
"""

from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app import db
from app.clasificadores import ClasificadorRespuestasGuardadas
from app.procesador import procesar_lote

RESPUESTAS = Path(__file__).parent.parent / "simulacion" / "respuestas.json"


class Ticket(BaseModel):
    id: str
    texto: str | None = ""


class Decision(BaseModel):
    categoria: Literal["acceso", "facturacion", "falla_tecnica", "otro"]
    prioridad: Literal["alta", "normal"]


app = FastAPI(title="Clasificador de soporte")
# Permite que el frontend (React, en otro puerto) llame a esta API.
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"],
                   allow_methods=["*"], allow_headers=["*"])

db.crear_tablas()
clasificador = ClasificadorRespuestasGuardadas(RESPUESTAS)


@app.post("/clasificar")
def clasificar(tickets: list[Ticket]) -> list[dict]:
    entrada = [t.model_dump() for t in tickets]
    resultados = procesar_lote(entrada, clasificador)
    db.guardar(entrada, resultados)
    return resultados


@app.get("/historial")
def ver_historial(limite: int = 50) -> list[dict]:
    return db.historial(limite)


@app.patch("/historial/{registro}", status_code=204)
def resolver_revision(registro: int, decision: Decision) -> None:
    if not db.resolver(registro, decision.categoria, decision.prioridad):
        raise HTTPException(status_code=404, detail="El registro no existe.")
