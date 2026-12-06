// Serves out/site locally: npm run serve [-- --port=8000]
const { serve, ROOT } = require('../tests/server.cjs');
const port = Number(process.argv.find((a) => a.startsWith('--port='))?.split('=')[1] || 8000);
serve(ROOT, port).then(() => console.log(`Formation Grist : http://localhost:${port}/`));
