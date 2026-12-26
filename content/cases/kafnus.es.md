---
role: Uno de los dos autores principales, junto con un compañero de Telefónica
status: En uso en la plataforma de Smart Cities. Componente FIWARE en incubación
---

## El problema

En una plataforma FIWARE, el Context Broker sabe cómo está la ciudad en este momento: qué plazas de aparcamiento quedan libres o qué mide cada sensor. Cada vez que algo cambia, envía una notificación. Si nadie la guarda, ese dato se pierde.

De guardarlas se encargaba Cygnus. Kafnus lo sustituye por una arquitectura construida sobre Kafka, que puede crecer por partes y que no pierde el hilo si una base de datos se cae.

## Cómo funciona

El Context Broker publica las notificaciones directamente en Kafka. A partir de ahí, el trabajo se reparte entre dos piezas:

- **Kafnus NGSI**, en Node.js, lee cada notificación, la enriquece y la convierte en un mensaje con estructura. Cada tipo de flujo (histórico, último valor, MongoDB…) tiene su propio agente.
- **Kafnus Connect**, sobre Kafka Connect, la escribe en su destino: PostGIS, MongoDB o un servicio HTTP.

## Decisiones que importan

**Quien procesa no sabe de SQL.** Al principio, la parte que procesaba las notificaciones también decidía en qué tabla iba cada una. Ahora solo añade cabeceras con el contexto, y una transformación propia dentro de Kafka Connect elige el esquema y la tabla. Así se puede admitir un modelo de datos nuevo sin tocar el procesador.

**Una fila mala no para el resto.** Los registros que fallan van a una cola aparte y acaban en una tabla de errores, donde se pueden consultar.

**El orden se cuida por entidad.** Usar el identificador de cada entidad como clave mantiene sus cambios en orden y permite procesar muchas entidades en paralelo.

**De Python a Node.js.** La primera versión del procesador estaba en Python con Faust. Se reescribió en Node.js.

## Cómo sabemos que funciona

Las pruebas de extremo a extremo levantan el sistema completo en contenedores, envían notificaciones y comprueban qué ha llegado a la base de datos. Hay pruebas específicas para los lotes con errores y para una base de datos que se cae y vuelve. En marcha, se vigila con Prometheus y Grafana.

Kafnus es código abierto (AGPL), está en el [catálogo de FIWARE](https://github.com/FIWARE/catalogue/blob/master/core/README.md#kafnus) y aparece en [awesome-europe](https://github.com/GeiserX/awesome-europe).
