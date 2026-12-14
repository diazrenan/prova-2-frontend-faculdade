import 'dotenv/config';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import express from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { randomUUID } from 'node:crypto';
import { loadTools } from './utils/tool.js';

const PORT = process.env.MCP_PORT ?? 3002;

// ── Carrega todas as tools de app/Tools/ automaticamente ─────────────────────
const tools = await loadTools(resolve('app/Tools'));

console.log(`[mcp] ${tools.length} tool(s) carregada(s): ${tools.map((t) => t.name).join(', ')}`);

// ── Fábrica: cria e configura um McpServer + Transport por sessão ─────────────
// O SDK não permite reutilizar um McpServer em múltiplas conexões — cada
// sessão Streamable HTTP precisa de instâncias próprias.
const createSession = async () => {
  const server = new McpServer(
    { name: 'prova2-mcp', version: '1.0.0' },
    { capabilities: { tools: {} } },
  );

  for (const tool of tools) {
    server.registerTool(
      tool.name,
      {
        description: tool.description,
        inputSchema: tool.inputSchema,
      },
      async (args) => {
        const result = await tool.handle(args);
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      },
    );
  }

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),
  });

  await server.connect(transport);

  return { server, transport };
};

// ── Express + rota /mcp (Streamable HTTP) ────────────────────────────────────
const app = express();
app.use(express.json());

// Mapa sessionId → { server, transport }
const sessions = new Map();

const handleMcp = async (request, response) => {
  const sessionId = request.headers['mcp-session-id'];
  const isExistingSession = typeof sessionId === 'string' && sessions.has(sessionId);

  if (isExistingSession) {
    const { transport } = sessions.get(sessionId);
    await transport.handleRequest(request, response, request.body);
    return;
  }

  // Nova sessão — apenas POST initialize pode abrir sessão
  const { server, transport } = await createSession();

  transport.onclose = () => {
    const sid = transport.sessionId;
    sessions.delete(sid);
    console.log(`[mcp] sessão encerrada: ${sid}`);
    server.close().catch(() => {});
  };

  await transport.handleRequest(request, response, request.body);

  const newSid = transport.sessionId;
  if (newSid) {
    sessions.set(newSid, { server, transport });
    console.log(`[mcp] nova sessão: ${newSid}`);
  }
};

app.post('/mcp', handleMcp);
app.get('/mcp', handleMcp);
app.delete('/mcp', handleMcp);

// ── Healthcheck ───────────────────────────────────────────────────────────────
app.get('/health', (_request, response) => {
  response.json({ status: 'ok', tools: tools.map((t) => t.name) });
});

// ── Inicia o servidor HTTP ────────────────────────────────────────────────────
const server = createServer(app);

server.listen(PORT, () => {
  console.log(`[mcp] servidor MCP (Streamable HTTP) rodando na porta ${PORT}`);
  console.log(`[mcp] endpoint: http://localhost:${PORT}/mcp`);
});
