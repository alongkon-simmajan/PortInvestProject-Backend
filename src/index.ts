import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import http from 'http';
import { portfoliosRoutes } from './routes/portfolios';
import { holdingsRoutes } from './routes/holdings';
import { transactionsRoutes } from './routes/transactions';
import { watchlistRoutes } from './routes/watchlist';
import { marketDataRoutes } from './routes/market-data';

const app = new Elysia()
  .use(cors())
  .get('/', () => ({
    message: 'PortInvest API',
    version: '1.0.0',
  }))
  .group('/api', (app) =>
    app
      .use(portfoliosRoutes)
      .use(holdingsRoutes)
      .use(transactionsRoutes)
      .use(watchlistRoutes)
      .use(marketDataRoutes)
  );

// Convert Node.js request to Web Standard Request
const server = http.createServer(async (req, res) => {
  const url = `http://${req.headers.host}${req.url}`;
  
  // Read request body if present
  let body: string | undefined;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    body = Buffer.concat(chunks).toString();
  }

  const request = new Request(url, {
    method: req.method,
    headers: req.headers as any,
    body: body,
  });

  const response = await app.fetch(request);
  const responseBody = await response.text();
  
  res.writeHead(response.status, Object.fromEntries(response.headers.entries()));
  res.end(responseBody);
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});

export type App = typeof app;
