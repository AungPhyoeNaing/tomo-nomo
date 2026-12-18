import io from 'socket.io-client';

const isProduction = import.meta.env.PROD;
const isLan = import.meta.env.DEV && import.meta.env.MODE === 'nomo-lan';

// In production, we connect to the same URL serving the page.
// A separate hosted backend can be configured for a static frontend deployment.
const URL = isLan ? undefined : import.meta.env.VITE_NOMO_SERVER_URL || (isProduction
  ? undefined 
  : `${window.location.protocol}//${window.location.hostname}:3080`);

const socket = io(URL, { 
    autoConnect: false,
    ...(isLan ? {
      transports: ['websocket', 'polling'],
      tryAllTransports: true,
      timeout: 5000,
      reconnectionDelay: 400,
      reconnectionDelayMax: 2500
    } : {})
});

export default socket;
