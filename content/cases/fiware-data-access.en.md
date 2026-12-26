---
role: One of the main developers. It is my main project now
status: In use on the Smart Cities platform. FIWARE incubating component
---

## The problem

A dashboard comparing three years of traffic has to read a huge number of rows to show a handful. If every query goes to the source database, it is slow, and it takes resources away from everything else.

On the platform, that was the job of Pentaho CDA. FIWARE Data Access (FDA) replaces it with an open, lighter service.

## How it works

There are two ideas:

- An **FDA** is a dataset. It is defined by a query to PostgreSQL or MongoDB, or by uploading a file. The service saves the result as Parquet files in MinIO.
- A **DA** is a saved question about that dataset, with parameters. Applications call it by its address and get JSON, CSV or Excel back, without knowing where the data lives.

The answers come from DuckDB, which runs inside the service and reads the Parquet files directly. There is no extra database to look after.

## Decisions that matter

**Two roles that never call each other.** The API answers queries and the *Fetcher* brings in new data. They coordinate only through MongoDB and object storage, so either one can be scaled without touching the other.

**Refresh only what is recent.** With sliding windows and partitions, each refresh brings the last few days, not the whole history. Now and then a full refresh picks up data that arrived late.

**No work for nobody.** A dataset can wait for its first query before it loads, and expire afterwards. If many queries arrive at once, a single load is started and the rest wait for its result.

**No forced migrations.** Clients written for Pentaho CDA keep working, through an address that understands the old format.

## How we know it works

Besides integration tests against real services in containers, a performance suite generates a large table and measures creation, queries and simultaneous load.

FIWARE Data Access is open source (AGPL) and its [documentation](https://github.com/telefonicaid/fiware-data-access/tree/main/doc) is public.
