---
role: Autor. Trabajo de fin de máster
status: Terminado en 2025. Se desplegó en Azure
---

## La pregunta

El INE publica cada mes cuántos turistas llegan a España (FRONTUR) y cuánto gastan (EGATUR). Son datos muy buenos, repartidos entre tablas e informes en PDF. Quise ver si alguien podía preguntar «¿cuántos turistas se esperan en agosto?» o «resume el último informe» y recibir una respuesta útil.

## Cómo funciona

Un agente supervisor lee la pregunta y decide a quién llamar:

- El de **predicción** consulta modelos entrenados con los datos oficiales: series temporales ARIMA para las llegadas por comunidad autónoma y una regresión para el gasto medio diario.
- El de **documentos** busca en los informes del INE y responde con lo que dicen (RAG).
- El de **informes** junta los resultados de los demás y los interpreta.

Las herramientas están en un servidor MCP, separado de los agentes. La parte que conversa se puede cambiar sin tocar los modelos.

## Decisiones que importan

**Separar lo oficial de lo estimado.** Una cifra publicada por el INE y una predicción no valen lo mismo. Las cifras oficiales se recuperan de los documentos. Las predicciones salen de los modelos y son estimaciones.

**Explicar las predicciones.** El modelo de gasto devuelve también cuánto ha pesado cada dato en el resultado, con valores SHAP. Es la misma idea que estudié en mis trabajos de fin de grado.

**Llevarlo hasta el final.** Servidor, cliente e inspector tienen su propia imagen de Docker y se desplegaron en Azure.

## Lo que tiene de límite

Los modelos aprenden del pasado. Si el turismo cambia de golpe, hay que volver a entrenarlos con datos nuevos.
