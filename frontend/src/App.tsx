import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import type { Signal } from './types';
import { SignalCard } from './components/SignalCard';
import './index.css';

// Assuming backend runs on 4000
const SOCKET_URL = 'http://localhost:4000';

function App() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Initial Fetch
    const fetchSignals = async () => {
      try {
        const { data } = await axios.get(`${SOCKET_URL}/api/signals`);
        setSignals(data);
      } catch (err) {
        console.error('Failed to fetch signals', err);
      }
    };

    fetchSignals();

    // Socket Connection
    const socket = io(SOCKET_URL);

    socket.on('connect', () => {
      setConnected(true);
      console.log('Connected to socket');
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('new-signal', (newSignal: Signal) => {
      // Add new signal to top
      setSignals((prev) => [newSignal, ...prev]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div>
      <div className="container">
        <header style={{ marginTop: '2rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div className={`pulse-dot ${connected ? '' : 'offline'}`} />
            <h1 className="header-title">Trade Signals</h1>
          </div>
          <p className="header-subtitle">Real-time Nifty 50 Scalping Signals • 09:30 - 13:30</p>
        </header>

        {signals.length === 0 ? (
          <div className="empty-state">
            Waiting for signals...
          </div>
        ) : (
          <div className="grid">
            {signals.map((signal) => (
              <SignalCard key={signal._id} signal={signal} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
