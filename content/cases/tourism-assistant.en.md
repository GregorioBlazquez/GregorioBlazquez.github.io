---
role: Author. Master's thesis
status: Finished in 2025. It was deployed on Azure
---

## The question

Every month Spain's statistics office, INE, publishes how many tourists arrive (FRONTUR) and how much they spend (EGATUR). It is very good data, spread across tables and PDF reports. I wanted to see whether someone could ask "how many tourists are expected in August?" or "summarise the latest report" and get a useful answer.

## How it works

A supervisor agent reads the question and decides who to call:

- The **prediction** agent uses models trained on the official data: ARIMA time series for arrivals by region, and a regression for average daily spending.
- The **documents** agent searches INE's reports and answers with what they say (RAG).
- The **reports** agent brings the others' results together and interprets them.

The tools live in an MCP server, apart from the agents. The part that holds the conversation can change without touching the models.

## Decisions that matter

**Keep official figures and estimates apart.** A figure published by INE and a forecast are not worth the same. Official figures are retrieved from the documents. Forecasts come from the models and are estimates.

**Explain the predictions.** The spending model also returns how much each input weighed in the result, using SHAP values. It is the same idea I studied in my bachelor's theses.

**Take it all the way.** Server, client and inspector each have their own Docker image, and they were deployed on Azure.

## Where it falls short

The models learn from the past. If tourism changes suddenly, they need training again on new data.
