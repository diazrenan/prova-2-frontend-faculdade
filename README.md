# Prova 2 — Faculdade Unifaat

## 1. Integrantes e Divisão de Tarefas

| Integrante | RA | GitHub | Responsabilidades (Resumo) |
|---|---|---|---|
| Renan Dias | `6325033` | [@diazrenan](https://github.com/diazrenan) | Infraestrutura Docker/NGINX, Backend Core, Autenticação JWT via cookie `auth_token`, Cache Redis e Views V1 a V4 |
| Yuri Sanches | `6325238` | [Dooooc](https://github.com/Dooooc) | Tempo real com Socket.IO, mensageria RabbitMQ (Exchange + Workers), busca Elasticsearch e Views V5 a V9 |
| João Pedro | `6325175` | [Joaoz007](https://github.com/Joaoz007) | Servidor MCP `_mcp.js` (com 3 tools), observabilidade Prometheus/Grafana, diagrama de arquitetura e QA |

📐 Diagrama de arquitetura: [docs/arquitetura.md](./docs/arquitetura.md)

---

## 2. Como Subir o Projeto do Zero

### Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/) e [Docker Compose](https://docs.docker.com/compose/) instalados
- Portas `8080`, `3002`, `3003`, `15672` livres no host

### Passo a passo

**1. Clonar o repositório e configurar o ambiente**

```bash
git clone <url-do-repositorio>
cd prova-2-frontend-faculdade
```

Linux / macOS:
```bash
cp .env.example .env
```

Windows CMD:
```cmd
copy .env.example .env
```

**2. Construir e subir todos os containers**

```bash
docker compose up -d --build
```

**3. Executar migrations, seed e reindexação**

```bash
# Cria/atualiza as tabelas no PostgreSQL
docker compose run --rm nodecommand-container migrate

# Popula usuários, cursos, endereços e matrículas iniciais
docker compose run --rm nodecommand-container seed

# Enfileira todos os usuários para indexação no Elasticsearch
docker compose run --rm nodecommand-container reindex
```

### URLs de acesso

| Serviço | URL |
|---|---|
| **Aplicação (frontend + API)** | http://localhost:8080/login.html |
| **Grafana** | http://localhost:3003 (admin / admin) |
| **RabbitMQ Management** | http://localhost:15672 (guest / guest) |
| **MCP Server** | http://localhost:3002 |

### Credenciais de teste (criadas pelo `seed`)

| E-mail | Senha |
|---|---|
| `aluno@faculdade.edu.br` | `123456` |
| `maria@faculdade.edu.br` | `123456` |
| `joao@faculdade.edu.br` | `123456` |

---

## 3. Provas de Funcionamento dos Servidores

### 3.1 Logs dos Dois Workers (`save-message` e `sync-elastic`)

**Comandos:**

```bash
docker compose logs --tail=50 nodeworkersavemessage-container
docker compose logs --tail=50 nodeworkersyncelastic-container
```

**Saída — `nodeworkersavemessage-container`:**

```text
nodeworkersavemessage-container-1  | [worker] Listening on queue "save-message"...
```

**Saída — `nodeworkersyncelastic-container`:**

```text
nodeworkersyncelastic-container-1  | [worker] Listening on queue "sync-elastic"...
```

---

### 3.2 Chat em Tempo Real (Duas Abas Conversando)

Duas abas abertas no mesmo navegador com usuários distintos na mesma sala de curso, mostrando mensagens entregues instantaneamente e indicador de digitação via Socket.IO.

![Chat em tempo real — Aba 1](docs/chat-duas-abas1.png)

![Chat em tempo real — Aba 2](docs/chat-duas-abas2.png)

---

### 3.3 Servidor MCP (`tools/list` e `tools/call`)

O servidor MCP usa o protocolo **Streamable HTTP** (MCP SDK 1.32.x), que é **stateful**: cada sessão começa com uma chamada `initialize` que retorna um `mcp-session-id` no cabeçalho, usado nas chamadas seguintes.

**Passo 1 — Inicializar sessão e capturar o `mcp-session-id`:**

```bash
# Linux/macOS
SESSION=$(curl -si http://localhost:3002/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc":"2.0","id":0,"method":"initialize",
    "params":{
      "protocolVersion":"2024-11-05",
      "clientInfo":{"name":"curl-test","version":"1.0"},
      "capabilities":{}
    }
  }' | grep -i "mcp-session-id" | awk '{print $2}' | tr -d '\r')

echo "Session ID: $SESSION"
```

```powershell
# Windows PowerShell
$resp = Invoke-WebRequest -Uri "http://localhost:3002/mcp" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"jsonrpc":"2.0","id":0,"method":"initialize","params":{"protocolVersion":"2024-11-05","clientInfo":{"name":"curl-test","version":"1.0"},"capabilities":{}}}'

$SESSION = $resp.Headers["mcp-session-id"]
Write-Host "Session ID: $SESSION"
```

```json
{
  "jsonrpc": "2.0",
  "id": 0,
  "result": {
    "protocolVersion": "2024-11-05",
    "serverInfo": { "name": "prova2-mcp", "version": "1.0.0" },
    "capabilities": { "tools": {} }
  }
}
```

**Passo 2 — Listar tools disponíveis:**

```bash
curl -s http://localhost:3002/mcp \
  -H "Content-Type: application/json" \
  -H "mcp-session-id: $SESSION" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "tools": [
      {
        "name": "buscar_usuarios",
        "description": "Busca usuários pelo nome ou e-mail usando Elasticsearch com fuzzy matching."
      },
      {
        "name": "listar_cursos",
        "description": "Lista todos os cursos disponíveis com nome e professor."
      },
      {
        "name": "ultimas_mensagens_da_sala",
        "description": "Retorna as 15 mensagens mais recentes do chat de um curso (sala), ordenadas da mais antiga para a mais nova, com dados básicos do autor (id, nome, e-mail — sem senha)."
      }
    ]
  }
}
```

**Passo 3 — Chamar `buscar_usuarios`:**

```bash
curl -s http://localhost:3002/mcp \
  -H "Content-Type: application/json" \
  -H "mcp-session-id: $SESSION" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_usuarios","arguments":{"query":"aluno"}}}'
```

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "[{\"id\":\"1\",\"name\":\"Aluno Faculdade\",\"email\":\"aluno@faculdade.edu.br\"}]"
      }
    ]
  }
}
```

**Passo 4 — Chamar `listar_cursos`:**

```bash
curl -s http://localhost:3002/mcp \
  -H "Content-Type: application/json" \
  -H "mcp-session-id: $SESSION" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"listar_cursos","arguments":{}}}'
```

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "[{\"id\":1,\"name\":\"Desenvolvimento Web\",\"professor\":\"Prof. Ana Lima\"},{\"id\":2,\"name\":\"Arquitetura de Servidores\",\"professor\":\"Prof. Carlos Melo\"},{\"id\":3,\"name\":\"Banco de Dados\",\"professor\":\"Prof. Beatriz Costa\"}]"
      }
    ]
  }
}
```

**Passo 5 — Chamar `ultimas_mensagens_da_sala`:**

```bash
curl -s http://localhost:3002/mcp \
  -H "Content-Type: application/json" \
  -H "mcp-session-id: $SESSION" \
  -d '{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"ultimas_mensagens_da_sala","arguments":{"courseId":1}}}'
```

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "[]"
      }
    ]
  }
}
```

---

### 3.4 Painel do Grafana com Tráfego Real

**Verificando que o NGINX bloqueia `/api/metrics` com `403`:**

```bash
curl -i http://localhost:8080/api/metrics
```

```text
HTTP/1.1 403 Forbidden
Server: nginx/1.27.5
Date: ...
Content-Type: text/html
Content-Length: 153
Connection: keep-alive
```

Painel do Grafana mostrando requisições por rota, taxa de erros 4xx/5xx e cache HIT/MISS em tempo real:

![Painel Grafana — Requisições e Erros](docs/grafana-trafego1.png)

![Painel Grafana — Cache Hit/Miss e Latência p95](docs/grafana-trafego2.png)

---

### 3.5 Isolamento de Rede e Porta do Postgres Recusando Conexão

**a) Teste do host → `localhost:5432` recusa conexão** (Postgres não expõe porta para o host):

```bash
# Linux/macOS
nc -zv localhost 5432

# Windows PowerShell
Test-NetConnection -ComputerName localhost -Port 5432
```

```text
TcpTestSucceeded : False
```

**b) Teste de dentro do `nginx-container` (edge-network) → `postgres-container:5432` falha** (nginx não está na data-network):

```bash
docker compose exec nginx-container sh -c "nc -zv postgres-container 5432 || echo 'BLOQUEADO'"
```

```text
nc: bad address 'postgres-container'
BLOQUEADO
```

**c) Teste de dentro do `nodeweb-container` (data-network) → `postgres-container:5432` conecta com sucesso:**

```bash
docker compose exec nodeweb-container sh -c "nc -zv postgres-container 5432 && echo 'CONEXAO_OK'"
```

```text
postgres-container (172.23.0.11:5432) open
CONEXAO_OK
```

---

## 4. QA — Testes de Rede

### 4.1 Inspecionar as redes Docker

**`edge-network`** contém exclusivamente: `nginx-container`, `nodeweb-container`, `nodewebsocket-container`, `nodemcp-container` e `grafana-container`.

**`data-network`** contém: `nodeweb-container`, `nodewebsocket-container`, `nodemcp-container`, `nodeworkersavemessage-container`, `nodeworkersyncelastic-container`, `postgres-container`, `rabbitmq-container`, `elasticsearch-container`, `redis-container` e `prometheus-container`.

```bash
docker network inspect prova-2-frontend-faculdade_edge-network
docker network inspect prova-2-frontend-faculdade_data-network
```

```json
{
  "Name": "prova-2-frontend-faculdade_edge-network",
  "Containers": {
    "...": { "Name": "nginx-container", "IPv4Address": "172.22.0.x/16" },
    "...": { "Name": "nodeweb-container", "IPv4Address": "172.22.0.x/16" },
    "...": { "Name": "nodewebsocket-container", "IPv4Address": "172.22.0.x/16" },
    "...": { "Name": "nodemcp-container", "IPv4Address": "172.22.0.x/16" },
    "...": { "Name": "grafana-container", "IPv4Address": "172.22.0.x/16" }
  }
}
```

```json
{
  "Name": "prova-2-frontend-faculdade_data-network",
  "Containers": {
    "...": { "Name": "nodeweb-container",                "IPv4Address": "172.23.0.x/16" },
    "...": { "Name": "nodewebsocket-container",          "IPv4Address": "172.23.0.x/16" },
    "...": { "Name": "nodemcp-container",                "IPv4Address": "172.23.0.x/16" },
    "...": { "Name": "nodeworkersavemessage-container",  "IPv4Address": "172.23.0.x/16" },
    "...": { "Name": "nodeworkersyncelastic-container",  "IPv4Address": "172.23.0.x/16" },
    "...": { "Name": "postgres-container",               "IPv4Address": "172.23.0.11/16" },
    "...": { "Name": "rabbitmq-container",               "IPv4Address": "172.23.0.x/16" },
    "...": { "Name": "elasticsearch-container",          "IPv4Address": "172.23.0.x/16" },
    "...": { "Name": "redis-container",                  "IPv4Address": "172.23.0.x/16" },
    "...": { "Name": "prometheus-container",             "IPv4Address": "172.23.0.x/16" }
  }
}
```

### 4.2 Porta 5432 inacessível a partir do host

```powershell
Test-NetConnection -ComputerName localhost -Port 5432
```

```text
TcpTestSucceeded : False
```

### 4.3 `nginx-container` (edge-only) não alcança o Postgres

```bash
docker compose exec nginx-container sh -c "nc -zv postgres-container 5432 2>&1 || echo 'BLOQUEADO'"
```

```text
nc: bad address 'postgres-container'
BLOQUEADO
```

### 4.4 `nodeweb-container` (edge + data) alcança o Postgres com sucesso

```bash
docker compose exec nodeweb-container sh -c "nc -zv postgres-container 5432 && echo 'CONEXAO_OK'"
```

```text
postgres-container (172.23.0.11:5432) open
CONEXAO_OK
```

---

## 5. Observabilidade — Prometheus + Grafana

### Métricas coletadas (`GET /metrics`)

| Métrica | Tipo | Labels | Descrição |
|---|---|---|---|
| `http_requests_total` | Counter | `method`, `route`, `status` | Total de requisições HTTP |
| `cache_hits_total` | Counter | — | Acertos no cache Redis |
| `cache_misses_total` | Counter | — | Faltas no cache Redis |
| `jobs_dispatched_total` | Counter | `queue` | Jobs publicados no RabbitMQ |
| _(padrão Node.js)_ | Vários | — | CPU, memória, GC, event loop (`collectDefaultMetrics`) |

### Painéis do dashboard `API Dashboard — Prova 2`

| # | Painel | Query PromQL principal |
|---|---|---|
| 1 | Requisições/s por rota | `sum by (route, method) (rate(http_requests_total[1m]))` |
| 2 | Taxa de erros 4xx | `sum by (route) (rate(http_requests_total{status_code=~"4.."}[1m]))` |
| 3 | Taxa de erros 5xx | `sum by (route) (rate(http_requests_total{status_code=~"5.."}[1m]))` |
| 4 | Cache hit vs miss | `rate(cache_hits_total[1m])` / `rate(cache_misses_total[1m])` |
| 5 | Cache Hit Rate (%) | `100 * hits / (hits + misses)` |

![Painel Grafana com métricas ao vivo](docs/grafana-trafego1.png)

---

## 6. Arquitetura

Ver [docs/arquitetura.md](./docs/arquitetura.md) para o diagrama completo com containers, redes, volumes, portas e fluxo de mensagens de chat.
