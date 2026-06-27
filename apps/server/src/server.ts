import http from 'http';
import app from './app';
import { env } from './config/env';
import { initSocket } from './socket/socket.handler';

const server = http.createServer(app);

// Initialize Socket.io server
initSocket(server);

server.listen(env.PORT, () => {
  console.log(`[Server] DevConnect backend running on http://localhost:${env.PORT}`);
});
