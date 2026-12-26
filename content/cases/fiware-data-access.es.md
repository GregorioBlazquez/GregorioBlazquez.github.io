---
role: Uno de los principales desarrolladores. Es mi proyecto principal ahora
status: En uso en la plataforma de Smart Cities. Componente FIWARE en incubación
---

## El problema

Un panel que compara el tráfico de los últimos tres años necesita leer muchísimas filas para enseñar unas pocas. Si cada consulta va contra la base de datos de origen, es lenta y además le quita recursos a todo lo demás.

En la plataforma, ese papel lo hacía Pentaho CDA. FIWARE Data Access (FDA) lo sustituye por un servicio abierto y más ligero.

## Cómo funciona

Hay dos ideas:

- Un **FDA** es un conjunto de datos. Se define con una consulta a PostgreSQL o MongoDB, o subiendo un fichero. El servicio guarda el resultado como ficheros Parquet en MinIO.
- Un **DA** es una pregunta guardada sobre ese conjunto, con parámetros. Las aplicaciones la llaman por su dirección y reciben JSON, CSV o Excel, sin saber dónde están los datos.

Quien responde es DuckDB, que va dentro del propio servicio y lee los Parquet directamente. No hay otra base de datos que mantener.

## Decisiones que importan

**Dos papeles que no se llaman entre sí.** La API atiende consultas y el *Fetcher* trae datos nuevos. Solo se coordinan a través de MongoDB y del almacenamiento, así que se puede ampliar uno sin tocar el otro.

**Actualizar solo lo reciente.** Con ventanas deslizantes y particiones, cada actualización trae los últimos días, no el histórico entero. De vez en cuando, una actualización completa recupera los datos que llegaron tarde.

**No trabajar para nadie.** Un conjunto puede esperar a su primera consulta para cargarse y caducar después. Si llegan muchas consultas a la vez, se lanza una sola carga y las demás esperan el resultado.

**No obligar a migrar.** Los clientes escritos para Pentaho CDA siguen funcionando gracias a una dirección compatible con el formato antiguo.

## Cómo sabemos que funciona

Además de las pruebas de integración con servicios reales en contenedores, hay una batería de rendimiento que genera una tabla grande y mide creación, consultas y carga simultánea.

FIWARE Data Access es código abierto (AGPL) y su [documentación](https://github.com/telefonicaid/fiware-data-access/tree/main/doc) es pública.
