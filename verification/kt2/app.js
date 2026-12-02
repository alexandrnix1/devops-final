const { createServer } = require('node:http');


function createApp({ log = console.log } = {}) {

  return createServer(async (req, res) => {
    const path = (req.url || '/').split('?')[0];
    const route = ['/', '/health'].includes(path) ? path : 'other';
    log(new Date().toISOString() + ' ' + req.method + ' ' + route);

    if (req.method !== 'GET') {
      res.writeHead(405, { allow: 'GET' }).end('Method not allowed');
    } else if (route === '/') {
      res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }).end('Hello from KT2');
    } else if (route === '/health') {
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ status: 'ok' }));

    } else {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
    }
  });
}

module.exports = { createApp };
