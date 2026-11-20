import { build, createServer } from 'vite';
const configFile = new URL('../desktop.vite.config.ts', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
if (process.argv[2] === 'dev') {
  const server = await createServer({ configFile: decodeURIComponent(configFile) });
  await server.listen(); server.printUrls();
} else if (process.argv[2] === 'build') {
  await build({ configFile: decodeURIComponent(configFile) });
} else throw new Error('Expected dev or build.');
