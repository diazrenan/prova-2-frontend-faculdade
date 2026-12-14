# Arquitetura — Prova 2

## Diagrama geral

```mermaid
graph TB
  %% ── Estilo de redes ─────────────────────────────────────────────────────
  classDef edge  fill:#dbeafe,stroke:#3b82f6,color:#1e3a8a
  classDef data  fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef ext   fill:#f3f4f6,stroke:#6b7280,color:#374151
  classDef store fill:#fef9c3,stroke:#ca8a04,color:#713f12

  %% ── Acesso externo (browser / cliente MCP) ──────────────────────────────
  Browser["🌐 Navegador\n(usuário final)"]:::ext
  MCPClient["🤖 Cliente MCP\n(IA / Kiro)"]:::ext

  %% ── Edge network (portas publicadas ao host) ────────────────────────────
  subgraph edge-network["edge-network  (bridge)"]
    direction TB
    NGINX["nginx-container\n:8080 → :80"]:::edge
    WEB["nodeweb-container\n:3000 (interno)"]:::edge
    WS["nodewebsocket-container\n:3001 (interno)"]:::edge
    MCP["nodemcp-container\n:3002 → :3002"]:::edge
    GRAFANA["grafana-container\n:3003 → :3000"]:::edge
  end

  %% ── Data network (serviços de dados — sem porta publicada) ─────────────
  subgraph data-network["data-network  (bridge)"]
    direction TB
    PG["postgres-container\n:5432"]:::store
    RABBIT["rabbitmq-container\n:5672  mgmt :15672"]:::store
    ELASTIC["elasticsearch-container\n:9200"]:::store
    REDIS["redis-container\n:6379"]:::store
    PROMETHEUS["prometheus-container\n:9090"]:::store
    W1["nodeworkersavemessage-container\n(queue: save-message)"]:::data
    W2["nodeworkersyncelastic-container\n(queue: sync-elastic)"]:::data
  end

  %% ── Volume compartilhado (vite build → nginx) ───────────────────────────
  VITE["nodevitecompiler-container\n(npx vite build --watch)"]:::ext
  PV[("public-volume")]:::store
  VITE -->|"dist/ gerado"| PV
  PV -->|":ro /var/www/public"| NGINX

  %% ── Fluxo de acesso web ──────────────────────────────────────────────────
  Browser -->|"HTTP :8080"| NGINX
  NGINX -->|"proxy /api → :3000"| WEB
  NGINX -->|"proxy /ws  → :3001"| WS

  %% ── Acesso MCP ───────────────────────────────────────────────────────────
  MCPClient -->|"POST /mcp :3002"| MCP

  %% ── Conexões data (edge → data) ─────────────────────────────────────────
  WEB  -->|"SQL"| PG
  WEB  -->|"GET/SET"| REDIS
  WEB  -->|"publish"| RABBIT
  WEB  -->|"search"| ELASTIC
  WS   -->|"SQL"| PG
  WS   -->|"publish/consume"| RABBIT
  MCP  -->|"SQL"| PG
  MCP  -->|"GET/SET"| REDIS
  MCP  -->|"search"| ELASTIC

  %% ── Workers ──────────────────────────────────────────────────────────────
  RABBIT -->|"consume save-message"| W1
  RABBIT -->|"consume sync-elastic"| W2
  W1 -->|"INSERT"| PG
  W2 -->|"index doc"| ELASTIC

  %% ── Observabilidade ──────────────────────────────────────────────────────
  WEB  -->|"GET /metrics"| PROMETHEUS
  PROMETHEUS -->|"datasource"| GRAFANA
```

---

## Os 5 entrypoints e suas unidades de execução

| Entrypoint | Container | Porta publicada | Redes |
|---|---|---|---|
| `_web.js` | `nodeweb-container` | — | edge + data |
| `_websocket.js` | `nodewebsocket-container` | — | edge + data |
| `_worker.js --queue=save-message` | `nodeworkersavemessage-container` | — | data only |
| `_worker.js --queue=sync-elastic` | `nodeworkersyncelastic-container` | — | data only |
| `_mcp.js` | `nodemcp-container` | **3002** | edge + data |
| `_command.js` | `nodecommand-container` | — | data only (profile: cli) |

> `_command.js` não é um entrypoint de longa duração — sobe sob demanda via `docker compose run --rm nodecommand-container <comando>` (profile `cli`).

---

## edge-network vs data-network

| Rede | Quem está | Por quê |
|---|---|---|
| **edge-network** | nginx, nodeweb, nodewebsocket, nodemcp, grafana | precisam receber tráfego externo (host ou nginx) |
| **data-network** | todos os containers Node + todos os datastores + prometheus | comunicação interna — bancos, filas e cache nunca ficam expostos diretamente ao host |

O Postgres, RabbitMQ, Redis e Elasticsearch **não têm porta publicada**, garantindo que só containers na `data-network` os alcançam.

---

## Fluxo completo de uma mensagem de chat

### Envio e fan-out em tempo real

```mermaid
sequenceDiagram
  actor U as Navegador
  participant WS as nodewebsocket-container
  participant RMQ as rabbitmq-container
  participant U2 as Outros clientes

  U->>WS: WebSocket connect + emit("message", {courseId, text})
  WS->>RMQ: publish → exchange "notifications" (routing key: courseId)
  RMQ-->>WS: deliver (binding: todos os consumers da sala)
  WS-->>U2: socket.emit("message", payload) [broadcast para a sala]
```

### Persistência assíncrona

```mermaid
sequenceDiagram
  participant WS as nodewebsocket-container
  participant RMQ as rabbitmq-container
  participant W1 as nodeworkersavemessage-container
  participant PG as postgres-container

  WS->>RMQ: publish → fila "save-message" {courseId, userId, text}
  RMQ-->>W1: consume (fila save-message)
  W1->>PG: INSERT INTO messages (course_id, user_id, text)
```

**Resumo:** o WebSocket publica a mensagem em dois destinos simultaneamente — o exchange `notifications` (fan-out para clientes conectados) e a fila `save-message` (persistência via worker). Os dois fluxos são independentes: a entrega em tempo real não bloqueia a gravação no banco.
