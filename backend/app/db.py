"""Base de datos del historial de clasificaciones.

SQLAlchemy habla con cualquier motor SQL. La variable de entorno DATABASE_URL elige cuál:
  - por defecto: sqlite:///soporte.db  (un archivo, no hay que instalar nada)
  - PostgreSQL:  postgresql://usuario:clave@localhost/soporte  (requiere pip install psycopg2-binary)
"""

import os
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Integer, String, Text, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///soporte.db")
motor = create_engine(DATABASE_URL)


class Base(DeclarativeBase):
    pass


class Clasificacion(Base):
    """Una fila por ticket clasificado."""

    __tablename__ = "clasificaciones"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    ticket_id: Mapped[str] = mapped_column(String(50))
    texto: Mapped[str] = mapped_column(Text)
    categoria: Mapped[str] = mapped_column(String(20))
    prioridad: Mapped[str] = mapped_column(String(10))
    revision: Mapped[bool] = mapped_column(Boolean)
    motivo: Mapped[str] = mapped_column(Text)
    creado: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))


def crear_tablas():
    Base.metadata.create_all(motor)


def guardar(tickets: list, resultados: list):
    with Session(motor) as sesion:
        for ticket, r in zip(tickets, resultados):
            sesion.add(Clasificacion(
                ticket_id=r["id"], texto=ticket.get("texto") or "",
                categoria=r["categoria"], prioridad=r["prioridad"],
                revision=r["revision"], motivo=r["motivo"],
            ))
        sesion.commit()


def resolver(registro: int, categoria: str, prioridad: str) -> bool:
    """Guarda la decisión de una persona. Devuelve False si el ticket no existe o no está en revisión."""
    with Session(motor) as sesion:
        fila = sesion.get(Clasificacion, registro)
        if fila is None or not fila.revision:
            return False
        fila.categoria = categoria
        fila.prioridad = prioridad
        fila.revision = False
        fila.motivo = "Revisado y confirmado por una persona."
        sesion.commit()
        return True


def historial(limite: int = 50) -> list:
    with Session(motor) as sesion:
        filas = sesion.query(Clasificacion).order_by(Clasificacion.id.desc()).limit(limite)
        return [
            {"registro": f.id, "id": f.ticket_id, "texto": f.texto, "categoria": f.categoria, "prioridad": f.prioridad,
             "revision": f.revision, "motivo": f.motivo, "creado": f.creado.isoformat()}
            for f in filas
        ]
