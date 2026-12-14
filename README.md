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

**Listar tools disponíveis:**

```bash
curl -s http://localhost:3002 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

```json
// Cole aqui a resposta de tools/list
```

**Chamar `buscar_usuarios`:**

```bash
curl -s http://localhost:3002 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_usuarios","arguments":{"query":"aluno"}}}'
```

```json
// Cole aqui a resposta de tools/call buscar_usuarios
```

**Chamar `listar_cursos`:**

```bash
curl -s http://localhost:3002 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"listar_cursos","arguments":{}}}'
```

```json
// Cole aqui a resposta de tools/call listar_cursos
```

**Chamar `ultimas_mensagens_da_sala`:**

```bash
curl -s http://localhost:3002 \
  -H "Content-Type: application/json" \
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
