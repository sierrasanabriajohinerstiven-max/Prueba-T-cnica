# Guía de estudio del proyecto

Esta guía crece con cada paso. Cada sección explica **qué hace**, **cómo se conecta** con lo demás
y trae **preguntas de repaso** como las que podría hacer el líder técnico.

## El flujo completo (mapa mental)

```
tickets.json / React
        │
        ▼
  API (FastAPI)
        │
        ▼
 ¿texto vacío? ──sí──► otro / normal / revision=true  (no se llama a la IA)
        │ no
        ▼
  clasificador (simulado)
        │
        ▼
  validador ──inválido o error──► otro / normal / revision=true
        │ válido
        ▼
  resultado ──► se guarda en la base de datos ──► se devuelve en orden
```

## Paso 1: estructura del repositorio
- `data/`: los datos de entrada; se separan del código.
- `backend/` y `frontend/`: cada parte tiene su carpeta y se puede ejecutar por separado.
- `docs/`: el razonamiento detrás del código. Esto es lo que demuestra el método de trabajo.

**Preguntas de repaso**
1. ¿Por qué el texto vacío se revisa *antes* del clasificador?
2. ¿Qué pasa con el resto del lote si un ticket falla?
