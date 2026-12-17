import React, { useState } from 'react';
import { Key, ShieldAlert, Check, RefreshCw, Activity, RotateCcw } from 'lucide-react';
import { setApiPlanLimit } from '../rapidapi';

export default function SettingsView({ addToast, apiStats, onResetStats }) {
  const [apiKey, setApiKey] = useState(localStorage.getItem('override_rapidapi_key') || '');
  const [apiHost, setApiHost] = useState(localStorage.getItem('override_rapidapi_host') || '');
  const [planLimit, setPlanLimit] = useState(localStorage.getItem('rapidapi_plan_limit') || '');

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

    setApiPlanLimit(planLimit.trim());

    addToast('API settings saved successfully!', 'success');
  };

  const handleReset = () => {
    localStorage.removeItem('override_rapidapi_key');
    localStorage.removeItem('override_rapidapi_host');
    setApiPlanLimit('');
    setApiKey('');
    setApiHost('');
    setPlanLimit('');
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

            <div className="form-group">
              <label>Basic Plan Request Limit (Optional)</label>
              <div className="input-group">
                <Activity className="input-icon" size={18} />
                <input 
                  type="number" 
                  min="1"
                  placeholder="e.g. 100 or 500 (auto-detected from headers if supported)" 
                  value={planLimit}
                  onChange={(e) => setPlanLimit(e.target.value)}
                />
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                Used to calculate remaining requests on your RapidAPI Basic plan when rate-limit headers are not exposed by CORS.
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

        {apiStats && (
          <div className="info-card glass" style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <div className="info-card-header">
                <Activity className="info-icon text-primary" size={20} />
                <h3>RapidAPI Request Usage</h3>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.78rem', borderRadius: '8px' }}
                onClick={onResetStats}
              >
                <RotateCcw size={13} />
                Reset Counter
              </button>
            </div>
            <div className="api-settings-stats-grid">
              <div className="api-settings-stat-box">
                <span className="detail-label">Total API Hits</span>
                <strong className="api-settings-stat-num">{apiStats.totalHits}</strong>
              </div>
              <div className="api-settings-stat-box">
                <span className="detail-label">Pending Requests</span>
                <strong className="api-settings-stat-num">{apiStats.pendingRequests}</strong>
              </div>
              <div className="api-settings-stat-box">
                <span className="detail-label">Success / Failed</span>
                <strong className="api-settings-stat-num">
                  {apiStats.successHits} / {apiStats.failedHits}
                </strong>
              </div>
              <div className="api-settings-stat-box">
                <span className="detail-label">429 Rate Limits</span>
                <strong className="api-settings-stat-num">{apiStats.rateLimitHits}</strong>
              </div>
            </div>
          </div>
        )}

        <div className="info-card glass" style={{ marginTop: '1.5rem', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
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
