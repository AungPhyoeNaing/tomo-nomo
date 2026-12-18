import { useState } from 'react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';

const EXPO_OUT = [0.16, 1, 0.3, 1];

export default function RoomInvite({ roomId, username, networkUrls }) {
  const [selected, setSelected] = useState('');
  const [copied, setCopied] = useState(false);
  const local = ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(location.hostname);
  const origin = local ? (networkUrls.includes(selected) ? selected : networkUrls[0]) : location.origin;
  const invite = origin && new URL(`/nomo?room=${roomId}`, origin).href;

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(invite);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Select and copy your invite link', invite);
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: EXPO_OUT }}
      className="nomo-card mx-auto max-w-md p-6 sm:p-7 text-center space-y-4"
    >
      <h2 className="font-['Fredoka'] text-2xl font-semibold break-words">{username}, invite a friend</h2>
      {invite ? (
        <>
          <p className="text-sm font-bold">Connect to the same Wi-Fi and scan to join.</p>
          {local && networkUrls.length > 1 && (
            <select
              className="w-full px-3"
              aria-label="Laptop Wi-Fi address"
              value={origin}
              onChange={event => { setSelected(event.target.value); setCopied(false); }}
            >
              {networkUrls.map(url => <option key={url} value={url}>{url}</option>)}
            </select>
          )}
          <div className="nomo-qr-well">
            <QRCodeSVG
              value={invite}
              title="Scan to join this Nomo room"
              size={200}
              marginSize={4}
              bgColor="#ffffff"
              fgColor="#123d66"
              className="mx-auto rounded-xl max-w-full h-auto"
            />
          </div>
          <div className="text-sm font-bold break-all select-all">{invite}</div>
          {navigator.clipboard?.writeText && (
            <button className="nomo-chip-3d px-5 py-3 font-bold cursor-pointer" type="button" onClick={copyInvite}>
              {copied ? 'Link copied ✓' : 'Copy invite link'}
            </button>
          )}
        </>
      ) : (
        <p>Open the Network address printed by Vite on your friend’s phone and enter the room code.</p>
      )}
      <p role="status" className="border-t border-dashed border-sky-300/70 dark:border-sky-700/70 pt-4 font-bold">
        Waiting for Player 2 · <span className="select-all break-all">{roomId}</span>
      </p>
    </motion.section>
  );
}
