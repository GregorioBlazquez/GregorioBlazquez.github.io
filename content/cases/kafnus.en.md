---
role: One of the two core authors, with a colleague at Telefónica
status: In use on the Smart Cities platform. FIWARE incubating component
---

## The problem

On a FIWARE platform, the Context Broker knows what the city looks like right now: which parking spaces are free, what each sensor reads. Every time something changes, it sends a notification. If nobody saves it, that piece of data is gone.

Saving them used to be Cygnus's job. Kafnus replaces it with an architecture built on Kafka, which can grow one part at a time and keeps its place if a database goes down.

## How it works

The Context Broker publishes its notifications straight to Kafka. From there, two parts share the work:

- **Kafnus NGSI**, written in Node.js, reads each notification, enriches it and turns it into a structured message. Each kind of flow (history, latest value, MongoDB and so on) has its own agent.
- **Kafnus Connect**, built on Kafka Connect, writes it where it belongs: PostGIS, MongoDB or an HTTP service.

## Decisions that matter

**The processor knows nothing about SQL.** At first, the part that processed notifications also decided which table each one went to. Now it only adds headers with the context, and a custom transform inside Kafka Connect picks the schema and table. A new data model can be supported without touching the processor.

**One bad row does not stop the rest.** Records that fail go to a separate queue and end up in an error table, where people can look them up.

**Order is kept per entity.** Using each entity's identifier as the key keeps its changes in order, while many entities are processed in parallel.

**From Python to Node.js.** The first version of the processor was written in Python with Faust. It was rewritten in Node.js.

## How we know it works

End-to-end tests start the whole system in containers, send notifications and check what reached the database. There are specific tests for batches with errors, and for a database that goes down and comes back. In operation, it is watched with Prometheus and Grafana.

Kafnus is open source (AGPL), is part of the [FIWARE catalogue](https://github.com/FIWARE/catalogue/blob/master/core/README.md#kafnus) and is listed in [awesome-europe](https://github.com/GeiserX/awesome-europe).
