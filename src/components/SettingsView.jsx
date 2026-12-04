import React, { useState } from 'react';
import { Key, ShieldAlert, Check, RefreshCw } from 'lucide-react';

export default function SettingsView({ addToast }) {
  const [apiKey, setApiKey] = useState(localStorage.getItem('override_rapidapi_key') || '');
  const [apiHost, setApiHost] = useState(localStorage.getItem('override_rapidapi_host') || '');

  const handleSave = (e) => {
    e.preventDefault();
    if (apiKey.trim()) {
      localStorage.setItem('override_rapidapi_key', apiKey.trim());
    } else {
      localStorage.removeItem('override_rapidapi_key');
    }

    if (apiHost.trim()) {
      localStorage.setItem('override_rapidapi_host', apiHost.trim());
    } else {
      localStorage.removeItem('override_rapidapi_host');
    }

    addToast('API settings saved successfully!', 'success');
  };

  const handleReset = () => {
    localStorage.removeItem('override_rapidapi_key');
    localStorage.removeItem('override_rapidapi_host');
    setApiKey('');
    setApiHost('');
    addToast('Reset to default system API Key.', 'info');
  };

  return (
    <div className="add-pnr-container animate-fade-in">
      <section className="add-pnr-section" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h2 className="section-title">API Settings</h2>
        <p className="section-subtitle">
          Configure your personal RapidAPI credentials to avoid rate limits (status 429 errors).
        </p>

        <form onSubmit={handleSave} className="pnr-location-form glass" style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label>RapidAPI Key</label>
              <div className="input-group">
                <Key className="input-icon" size={18} />
                <input 
                  type="password" 
                  placeholder="Enter your X-RapidAPI-Key" 
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                Leave empty to use the system default key.
              </span>
            </div>

            <div className="form-group">
              <label>RapidAPI Host</label>
              <div className="input-group">
                <Key className="input-icon" size={18} />
                <input 
                  type="text" 
                  placeholder="irctc-indian-railway-pnr-status.p.rapidapi.com" 
                  value={apiHost}
                  onChange={(e) => setApiHost(e.target.value)}
                />
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                Leave empty to use the default API host.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              <Check size={18} />
              Save Settings
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleReset} style={{ display: 'flex', gap: '6px' }}>
              <RefreshCw size={14} />
              Reset
            </button>
          </div>
        </form>

        <div className="info-card glass" style={{ marginTop: '2rem', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          <ShieldAlert className="text-wl" size={24} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 'bold', marginBottom: '4px' }}>Why configure an API key?</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              RapidAPI limits the number of requests per minute and per day on public shared keys. If you get a <strong>429 (Too Many Requests)</strong> error, subscribe to the free tier of the <strong>IRCTC Indian Railway PNR Status</strong> API on RapidAPI and enter your key above.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
