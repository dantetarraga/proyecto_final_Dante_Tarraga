import http from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const collectionPath = fileURLToPath(new URL('../API Toolshop - Postman/postman/Suite-API-Toolshop.postman_collection.json', import.meta.url));

function loadExamples() {
  const examples = [];
  const walk = items => items.forEach(item => {
    if (item.item) walk(item.item);
    for (const example of item.response || []) examples.push(example);
  });
  walk(JSON.parse(readFileSync(collectionPath, 'utf8')).item);
  return examples.map(example => {
    const url = example.originalRequest.url;
    const raw = typeof url === 'string' ? url : url.raw;
    return { ...example, method: example.originalRequest.method, path: raw.replace('{{mockUrl}}', '').split('?')[0] };
  });
}

export function startMockServer(port = 3100) {
  const examples = loadExamples();
  const server = http.createServer((req, res) => {
    req.resume();
    const path = req.url.split('?')[0];
    const candidates = examples.filter(e => e.method === req.method && e.path === path);
    const code = Number(req.headers['x-mock-response-code']);
    const match = candidates.find(e => e.name === req.headers['x-mock-response-name'])
      || candidates.find(e => e.code === code)
      || candidates[0];
    if (!match) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { name: 'mockRequestNotFoundError', message: `Sin ejemplo para ${req.method} ${path}` } }));
      return;
    }
    res.writeHead(match.code, Object.fromEntries((match.header || []).map(h => [h.key, h.value])));
    res.end(match.body);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, () => resolve(server));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.MOCK_PORT) || 3100;
  await startMockServer(port);
  console.log(`Mock de Toolshop en http://localhost:${port}`);
}
