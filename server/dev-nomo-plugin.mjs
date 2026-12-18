import { createRequire } from 'node:module';
import { networkInterfaces } from 'node:os';

const require = createRequire(import.meta.url);
const { Server } = require('socket.io');
const { attachGame } = require('./game');

export function inviteUrls(urls, interfaces = networkInterfaces()) {
  // Windows often lists WSL and VM adapters ahead of the Wi-Fi adapter.
  const ranks = new Map();
  for (const [name, addresses] of Object.entries(interfaces)) {
    const rank = /wi-?fi|wireless|^wl/i.test(name) ? 0
      : /virtual|vmware|vethernet|vbox|docker|^br-|^tun/i.test(name) ? 2 : 1;
    for (const { address } of addresses) ranks.set(address, rank);
  }
  const priority = url => ranks.get(new URL(url).hostname) ?? 1;
  return urls.filter(url => !new URL(url).hostname.startsWith('169.254.'))
    .sort((a, b) => priority(a) - priority(b));
}

export default function nomoDevPlugin() {
  return {
    name: 'nomo-lan',
    apply: 'serve',
    config: () => ({
      server: { hmr: false },
      // Discover both entry points up front. Opening Tomo after the first
      // invite must not cause a dependency re-bundle during a game.
      optimizeDeps: { entries: ['src/main.jsx', 'src/nomo/main.jsx'], include: ['astronomy-engine'] }
    }),
    transformIndexHtml: {
      order: 'pre',
      handler(html, { originalUrl }) {
        if (!/^\/nomo(?:[/?]|$)/.test(originalUrl || '')) return html;
        // Direct invites don't need Tomo's reading engine or external fonts.
        return html.replace(/<link [^>]*href="https:\/\/fonts\.[^>]*>/g, '')
          .replace('/src/main.jsx', '/src/nomo/main.jsx');
      }
    },
    configureServer(server) {
      const { httpServer } = server;
      if (!httpServer) throw new Error('Nomo LAN mode requires a Vite HTTP server.');
      const printUrls = server.printUrls;
      server.printUrls = () => {
        printUrls();
        const [preferred] = inviteUrls(server.resolvedUrls?.network || []);
        if (preferred) server.config.logger.info(`  Nomo on Wi-Fi  ${new URL('/nomo', preferred)}`);
      };
      const io = new Server(httpServer, {
        maxHttpBufferSize: 32 * 1024,
        pingInterval: 5000,
        pingTimeout: 8000
      });
      // Only the laptop itself needs the network URLs for a scannable invite.
      io.on('connection', socket => {
        if (['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(socket.handshake.address)) {
          socket.emit('lan_urls', inviteUrls(server.resolvedUrls?.network || []));
        }
      });
      const game = attachGame(io);
      httpServer.once('close', game.dispose);
    }
  };
}
