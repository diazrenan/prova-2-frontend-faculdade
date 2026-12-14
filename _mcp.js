import { createServer } from 'http';

const PORT = process.env.MCP_PORT ?? 3002;

const server = createServer((_req, res) => {
  res.writeHead(200);
  res.end('mcp placeholder\n');
});

server.listen(PORT, () => {
  console.log(`[mcp] Placeholder ativo na porta ${PORT}`);
});
