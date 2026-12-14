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
| **Aplicação (frontend + API)** | http://localhost:8081/login.html |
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

> **Como preencher este README:** após rodar `docker compose up -d --build` e executar os comandos abaixo, substitua cada bloco `# Cole aqui...` pela saída real do terminal e adicione os prints nos caminhos indicados (`docs/*.png`).

### 3.1 Logs dos Dois Workers (`save-message` e `sync-elastic`)

**Comandos:**

```bash
docker compose logs --tail=50 nodeworkersavemessage-container
docker compose logs --tail=50 nodeworkersyncelastic-container
```

**Saída — `nodeworkersavemessage-container`** (jobs consumidos e confirmados):

```text
# Cole aqui o output de: docker compose logs --tail=50 nodeworkersavemessage-container
```

**Saída — `nodeworkersyncelastic-container`** (jobs consumidos e confirmados):

```text
# Cole aqui o output de: docker compose logs --tail=50 nodeworkersyncelastic-container
```

---

### 3.2 Chat em Tempo Real (Duas Abas Conversando)

Duas abas abertas no mesmo navegador com usuários distintos na mesma sala de curso, mostrando mensagens entregues instantaneamente e indicador de digitação via Socket.IO.

![Chat em tempo real com duas abas](docs/chat-duas-abas.png)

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
// Cole aqui a resposta JSON do initialize (deve conter serverInfo e capabilities)
```

**Passo 2 — Listar tools disponíveis:**

```bash
curl -s http://localhost:3002/mcp \
  -H "Content-Type: application/json" \
  -H "mcp-session-id: $SESSION" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

```json
// Cole aqui a resposta de tools/list (deve listar buscar_usuarios, listar_cursos, ultimas_mensagens_da_sala)
```

**Passo 3 — Chamar `buscar_usuarios`:**

```bash
curl -s http://localhost:3002/mcp \
  -H "Content-Type: application/json" \
  -H "mcp-session-id: $SESSION" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_usuarios","arguments":{"query":"aluno"}}}'
```

```json
// Cole aqui a resposta de tools/call buscar_usuarios
```

**Passo 4 — Chamar `listar_cursos`:**

```bash
curl -s http://localhost:3002/mcp \
  -H "Content-Type: application/json" \
  -H "mcp-session-id: $SESSION" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"listar_cursos","arguments":{}}}'
```

```json
// Cole aqui a resposta de tools/call listar_cursos
```

**Passo 5 — Chamar `ultimas_mensagens_da_sala`:**

```bash
curl -s http://localhost:3002/mcp \
  -H "Content-Type: application/json" \
  -H "mcp-session-id: $SESSION" \
  -d '{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"ultimas_mensagens_da_sala","arguments":{"courseId":1}}}'
```

```json
// Cole aqui a resposta de tools/call ultimas_mensagens_da_sala
```

---

### 3.4 Painel do Grafana com Tráfego Real

**Verificando que o NGINX bloqueia `/api/metrics` com `403`:**

```bash
curl -i http://localhost:8080/api/metrics
```

Saída esperada:

```text
HTTP/1.1 403 Forbidden
...
```

Painel do Grafana mostrando requisições por rota, taxa de erros 4xx/5xx e cache HIT/MISS em tempo real:

![Painel Grafana com tráfego](docs/grafana-trafego.png)

---

### 3.5 Isolamento de Rede e Porta do Postgres Recusando Conexão

**a) Teste do host → `localhost:5432` deve recusar conexão** (Postgres não expõe porta para o host):

```bash
# Linux/macOS
nc -zv localhost 5432

# Windows PowerShell
Test-NetConnection -ComputerName localhost -Port 5432
```

```text
# Cole aqui a saída mostrando conexão recusada / TcpTestSucceeded: False
```

**b) Teste de dentro do `nginx-container` (edge-network) → `postgres-container:5432` deve falhar** (nginx não está na data-network):

```bash
docker compose exec nginx-container sh -c "nc -zv postgres-container 5432 || echo 'CONEXÃO RECUSADA'"
```

```text
# Cole aqui a saída mostrando falha de resolução DNS ou conexão recusada
```

**c) Teste de dentro do `nodeweb-container` (data-network) → `postgres-container:5432` deve conectar com sucesso:**

```bash
docker compose exec nodeweb-container sh -c "nc -zv postgres-container 5432 && echo 'CONEXÃO OK'"
```

```text
# Cole aqui a saída mostrando "postgres-container (5432) open" / CONEXÃO OK
```

---

## 4. QA — Testes de Rede (Seção 7.1)

Estes testes provam que o isolamento de rede está correto: dados inacessíveis pelo host, nginx sem rota para o banco, e nodeweb com acesso pleno.

### 4.1 Inspecionar as redes Docker

**`edge-network` — deve listar apenas: nginx, nodeweb, nodewebsocket, nodemcp, grafana**

```bash
docker network inspect prova-2-frontend-faculdade_edge-network
```

```json
// Cole aqui a saída (campo "Containers" deve mostrar apenas os 5 containers acima)
```

**`data-network` — deve listar todos os containers Node + todos os datastores + prometheus**

```bash
docker network inspect prova-2-frontend-faculdade_data-network
```

```json
// Cole aqui a saída (campo "Containers" deve incluir nodeweb, nodewebsocket, nodemcp,
// os dois workers, postgres, rabbitmq, elasticsearch, redis e prometheus)
```

### 4.2 Porta 5432 inacessível a partir do host

O Postgres não publica porta alguma — a conexão do host deve ser recusada.

```bash
# Linux/macOS
nc -zv localhost 5432
```

```powershell
# Windows PowerShell
Test-NetConnection -ComputerName localhost -Port 5432
```

```text
# Cole aqui a saída mostrando:
# Linux/macOS: "Connection refused" ou "nc: connect to localhost port 5432 (tcp) failed"
# Windows:     "TcpTestSucceeded : False"
```

### 4.3 `nginx-container` (edge-only) não alcança o Postgres

```bash
docker compose exec nginx-container sh -c "nc -zv postgres-container 5432 2>&1 || echo 'BLOQUEADO'"
```

```text
# Cole aqui a saída mostrando falha de resolução de nome ou conexão recusada:
# Exemplo: "nc: getaddrinfo for host "postgres-container" port 5432: Name or service not known"
# seguido de: BLOQUEADO
```

### 4.4 `nodeweb-container` (edge + data) alcança o Postgres com sucesso

```bash
docker compose exec nodeweb-container sh -c "nc -zv postgres-container 5432 && echo 'CONEXÃO OK'"
```

```text
# Cole aqui a saída mostrando:
# "postgres-container (172.x.x.x:5432) open"
# CONEXÃO OK
```

---

## 5. Observabilidade — Prometheus + Grafana

### Métricas coletadas (`GET /metrics`)

| Métrica | Tipo | Labels | Descrição |
|---|---|---|---|
| `http_requests_total` | Counter | `method`, `route`, `status` | Total de requisições HTTP |
| `http_request_duration_seconds` | Histogram | `method`, `route`, `status` | Duração em segundos (p50, p95, p99) |
| `cache_hits_total` | Counter | — | Acertos no cache Redis |
| `cache_misses_total` | Counter | — | Faltas no cache Redis |
| `jobs_dispatched_total` | Counter | `queue` | Jobs publicados no RabbitMQ |
| _(padrão Node.js)_ | Vários | — | CPU, memória, GC, event loop (`collectDefaultMetrics`) |

### Painéis do dashboard `API Dashboard — Prova 2`

| # | Painel | Query PromQL principal |
|---|---|---|
| 1 | Requisições/s por rota | `sum by (route, method) (rate(http_requests_total[1m]))` |
| 2 | Taxa de erros 4xx | `sum by (route) (rate(http_requests_total{status=~"4.."}[1m]))` |
| 3 | Taxa de erros 5xx | `sum by (route) (rate(http_requests_total{status=~"5.."}[1m]))` |
| 4 | Cache hit vs miss | `rate(cache_hits_total[1m])` / `rate(cache_misses_total[1m])` |
| 5 | Cache Hit Rate (%) | `100 * hits / (hits + misses)` |
| 6 | Latência p95 por rota | `histogram_quantile(0.95, sum by (route,le) (rate(http_request_duration_seconds_bucket[1m])))` |

**Print do Grafana com tráfego real:**

![Painel Grafana com métricas ao vivo](docs/grafana-trafego.png)

---

## 6. Arquitetura

Ver [docs/arquitetura.md](./docs/arquitetura.md) para o diagrama completo com containers, redes, volumes, portas e fluxo de mensagens de chat.
