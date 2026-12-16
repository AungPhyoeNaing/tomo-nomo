import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Server } = require('socket.io');
const { attachGame } = require('./game');

export default function nomoDevPlugin() {
  return {
    name: 'nomo-lan',
    apply: 'serve',
    configureServer({ httpServer }) {
      if (!httpServer) throw new Error('Nomo LAN mode requires a Vite HTTP server.');
      const io = new Server(httpServer, { maxHttpBufferSize: 32 * 1024 });
      const game = attachGame(io);
      httpServer.once('close', game.dispose);
    }
  };
}
