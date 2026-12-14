"""Uso: python clasificar.py ../data/tickets.json [salida.json]"""

import json
import sys

from app.clasificadores import ClasificadorReglas
from app.procesador import procesar_lote


def main():
    entrada = sys.argv[1] if len(sys.argv) > 1 else "../data/tickets.json"
    with open(entrada, encoding="utf-8") as f:
        tickets = json.load(f)
    if not isinstance(tickets, list):
        sys.exit("El archivo debe contener una lista de tickets, por ejemplo: [{\"id\": \"T01\", \"texto\": \"...\"}]")

    resultados = procesar_lote(tickets, ClasificadorReglas())
    texto = json.dumps(resultados, ensure_ascii=False, indent=2)

    if len(sys.argv) > 2:
        with open(sys.argv[2], "w", encoding="utf-8") as f:
            f.write(texto)
    print(texto)


if __name__ == "__main__":
    main()
