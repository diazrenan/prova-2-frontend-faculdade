/**
 * Script de smoke test para o servidor MCP.
 * Faz: initialize → notifications/initialized → tools/list → tools/call (listar_cursos)
 * Executar de dentro do nodemcp-container: node mcp-test.mjs
 */

const BASE = `http://localhost:${process.env.MCP_PORT ?? 3002}/mcp`;

const post = async (body, sessionId) => {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/event-stream',
  };
  if (sessionId) headers['mcp-session-id'] = sessionId;

  const res = await fetch(BASE, { method: 'POST', headers, body: JSON.stringify(body) });
  const sid = res.headers.get('mcp-session-id');
  const text = await res.text();

  // SSE payload: extrai a linha "data: {...}"
  const dataLine = text.split('\n').find((l) => l.startsWith('data:'));
  const json = dataLine ? JSON.parse(dataLine.replace(/^data:\s*/, '')) : null;

  return { sid, json, status: res.status };
};

// 1) initialize
const init = await post({
  jsonrpc: '2.0', id: 0, method: 'initialize',
  params: {
    protocolVersion: '2024-11-05',
    clientInfo: { name: 'mcp-test', version: '1.0' },
    capabilities: {},
  },
});

const SESSION = init.sid;
console.log('\n=== initialize ===');
console.log('status:', init.status);
console.log('session-id:', SESSION);
console.log(JSON.stringify(init.json, null, 2));

// 2) notifications/initialized (sem resposta esperada)
await post({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }, SESSION);

// 3) tools/list
const list = await post({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }, SESSION);
console.log('\n=== tools/list ===');
console.log('status:', list.status);
console.log(JSON.stringify(list.json, null, 2));

// 4) tools/call — listar_cursos
const call = await post({
  jsonrpc: '2.0', id: 2, method: 'tools/call',
  params: { name: 'listar_cursos', arguments: { page: 1 } },
}, SESSION);
console.log('\n=== tools/call listar_cursos ===');
console.log('status:', call.status);
console.log(JSON.stringify(call.json, null, 2));
