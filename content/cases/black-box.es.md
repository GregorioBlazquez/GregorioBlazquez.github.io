---
role: Autor. Trabajos de fin de grado de Matemáticas y de Informática
status: Terminados en 2024, en colaboración con Oliver Wyman
---

## La pregunta

Un modelo puede acertar mucho y no saber decir por qué. Si decide sobre un crédito, eso no basta: hay que poder explicar la decisión y comprobar que no es injusta. Dediqué mis dos trabajos de fin de grado a esa pregunta, uno desde cada carrera.

## La teoría

El de Matemáticas construye la base formal de SHAP. Este método reparte el mérito de una predicción entre las variables, igual que los valores de Shapley reparten una ganancia entre los jugadores de un juego cooperativo. Termina aplicándolo a un caso real, con explicaciones de cada decisión y del modelo completo.

## La práctica

El de Informática pone a prueba las técnicas más usadas (PFI, PDP, ALE, LIME y SHAP) con datos distintos. Esto es lo que encontré:

- **No toda medida de importancia es fiable.** La que trae de serie un *random forest* puede inflar las variables numéricas. PFI resultó más robusta, sobre todo cuando el modelo se ha sobreajustado.
- **El sesgo se aprende y se puede ver.** Con datos de riesgo de crédito, los modelos podían aprender patrones discriminatorios por género. SHAP ayudó a detectarlos.
- **Explicar también sirve para arreglar.** En un clasificador de sentimiento de textos, LIME y SHAP sacaron a la luz errores de preprocesamiento y sobreajuste.
- **Los gráficos también se equivocan.** Con datos artificiales, donde la respuesta correcta se conoce, PDP y ALE se apartaban del resultado teórico.

Con muchas variables, explicar bien un modelo sigue siendo difícil.
