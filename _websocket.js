import { createServer } from 'http';

const PORT = process.env.WS_PORT ?? 3001;

const server = createServer((_req, res) => {
  res.writeHead(200);
  res.end('websocket placeholder\n');
});

server.listen(PORT, () => {
  console.log(`[websocket] Placeholder ativo na porta ${PORT}`);
});
