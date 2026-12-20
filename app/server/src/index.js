import { app } from './app.js';

const port = Number(process.env.PORT || 4000);
const server = app.listen(port, () => console.log(`API on http://127.0.0.1:${port}`));

// Keep HTTP server timeouts above typical client keep-alive idle timeouts to prevent ECONNRESET races.
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;
server.requestTimeout = 30_000;
