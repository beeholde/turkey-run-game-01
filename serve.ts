// Local play-test server: serves game/ on http://localhost:8080 so the game
// can be played and photographed in desktop Chrome. Node standard library.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'game');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

createServer(async (request, response) => {
  const path = normalize(join(root, (request.url || '/').split('?')[0].replace(/^\//, '') || 'index.html'));
  try {
    const body = await readFile(path);
    response.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end('not found');
  }
}).listen(8080, () => console.log('serving game/ at http://localhost:8080'));
