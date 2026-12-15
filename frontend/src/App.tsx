import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { useEffect, useState } from 'react';

type BackendStatus = 'checking' | 'connected' | 'unavailable';

function App() {
  const [backendStatus, setBackendStatus] = useState<BackendStatus>('checking');

  useEffect(() => {
    let active = true;
    let unlisten: (() => void) | undefined;

    async function checkBackend() {
      try {
        const runningInTauri = '__TAURI_INTERNALS__' in window;
        if (runningInTauri) {
          unlisten = await listen('backend-stopped', () => {
            if (active) setBackendStatus('unavailable');
          });
        }
        const baseUrl = runningInTauri
          ? await invoke<string>('backend_url')
          : 'http://127.0.0.1:8080';
        const response = await fetch(`${baseUrl}/api/health`);
        if (!response.ok)
          throw new Error('Backend response was not successful');
        const health: unknown = await response.json();
        if (
          typeof health !== 'object' ||
          health === null ||
          !('status' in health) ||
          health.status !== 'ok'
        ) {
          throw new Error('Backend health check failed');
        }
        if (active) setBackendStatus('connected');
      } catch {
        if (active) setBackendStatus('unavailable');
      }
    }

    void checkBackend();
    return () => {
      active = false;
      unlisten?.();
    };
  }, []);

  return (
    <main className="app-shell">
      <header className="brand">
        <p className="brand-label">MEDIA CENTER · LINUX</p>
        <h1>Vidora</h1>
      </header>

      <section className="welcome" aria-labelledby="welcome-title">
        <p className="eyebrow">Votre cinéma à la maison</p>
        <h2 id="welcome-title">Bienvenue sur Vidora</h2>
        <p>
          Le catalogue et le lecteur seront disponibles ici. Le socle de
          l’application est en cours de construction.
        </p>
        <p className="backend-status" role="status">
          Backend local :{' '}
          {backendStatus === 'checking'
            ? 'connexion…'
            : backendStatus === 'connected'
              ? 'connecté'
              : 'indisponible'}
        </p>
      </section>
    </main>
  );
}

export default App;
