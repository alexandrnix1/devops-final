const { createServer } = require('node:http');
const { Registry, collectDefaultMetrics, Counter } = require('prom-client');

function createApp({ log = console.log } = {}) {
  const registry = new Registry();
  collectDefaultMetrics({ register: registry });
  const requests = new Counter({
    name: 'http_requests_total',
    help: 'Completed HTTP requests',
    labelNames: ['method', 'route', 'status'],
    registers: [registry],
  });
  return createServer(async (req, res) => {
    const path = (req.url || '/').split('?')[0];
    const route = ['/', '/health', '/metrics'].includes(path) ? path : 'other';
    log(new Date().toISOString() + ' ' + req.method + ' ' + route);
    res.once('finish', () => requests.inc({
      method: req.method === 'GET' ? 'GET' : 'OTHER', route, status: String(res.statusCode),
    }));
    if (req.method !== 'GET') {
      res.writeHead(405, { allow: 'GET' }).end('Method not allowed');
    } else if (route === '/') {
      res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }).end('DevOps Final Project');
    } else if (route === '/health') {
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ status: 'ok' }));
    } else if (route === '/metrics') {
      try {
        const payload = await registry.metrics();
        res.writeHead(200, { 'content-type': registry.contentType }).end(payload);
      } catch {
        res.writeHead(500, { 'content-type': 'text/plain' }).end('Metrics unavailable');
      }
    } else {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
    }
  });
}

module.exports = { createApp };
