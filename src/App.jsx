import { useState, useEffect } from 'react';
import EmptyStateScreen from './screens/EmptyStateScreen.jsx';
import InvestorListScreen from './screens/InvestorListScreen.jsx';
import CreateSPVScreen from './screens/CreateSPVScreen.jsx';
import FeesScreen from './screens/FeesScreen.jsx';
import InvestorProfileScreen from './screens/InvestorProfileScreen.jsx';
import DesignSystemScreen from './screens/DesignSystemScreen.jsx';

const navToScreen = {
  Dashboard: 'Dashboard',
  Lead: 'Lead',
  'Profiles and Teams': 'InvestorProfile',
};

export default function App() {
  const [screen, setScreen] = useState('Dashboard');
  const [dsPage, setDsPage] = useState('Components');
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Deep-link via ?screen= (also lets the smoke test land directly on the docs).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('screen');
    if (!p) return;
    const key = p.toLowerCase();
    const map = {
      dashboard: 'Dashboard', lead: 'Lead', createspv: 'CreateSPV', fees: 'Fees', investorprofile: 'InvestorProfile',
      ds: 'DesignSystem', designsystem: 'DesignSystem', components: 'DesignSystem', foundations: 'DesignSystem',
      audit: 'DesignSystem',
    };
    const dest = map[key];
    if (!dest) return;
    if (key === 'foundations') setDsPage('Foundations');
    if (key === 'components') setDsPage('Components');
    if (key === 'audit') setDsPage('Audit');
    setScreen(dest);
  }, []);

  const navigate = (dest) => {
    if (navToScreen[dest]) setScreen(navToScreen[dest]);
    else setScreen(dest);
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {screen !== 'DesignSystem' && (
        <div style={{
          position: 'fixed', top: 12, right: 16, zIndex: 100,
          display: 'flex', gap: 6,
        }}>
          <button
            onClick={() => { setDsPage('Audit'); setScreen('DesignSystem'); }}
            style={{
              background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-md)', padding: '5px 10px',
              font: '500 11px/1 var(--font-body)', color: 'var(--fg-muted)',
              cursor: 'pointer', fontSize: 11,
            }}>
            ◷ Audit
          </button>
          <button
            onClick={() => setScreen('DesignSystem')}
            style={{
              background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-md)', padding: '5px 10px',
              font: '500 11px/1 var(--font-body)', color: 'var(--fg-muted)',
              cursor: 'pointer', fontSize: 11,
            }}>
            ◳ Design system
          </button>
          <button
            onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}
            style={{
              background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-md)', padding: '5px 10px',
              font: '500 11px/1 var(--font-body)', color: 'var(--fg-muted)',
              cursor: 'pointer', fontSize: 11,
            }}>
            {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
        </div>
      )}

      <div style={{ flex: 1, overflow: 'hidden' }}>
        {screen === 'Dashboard' && <EmptyStateScreen onNavigate={navigate} />}
        {screen === 'Lead' && <InvestorListScreen onNavigate={navigate} />}
        {screen === 'CreateSPV' && <CreateSPVScreen onNavigate={navigate} />}
        {screen === 'Fees' && <FeesScreen onNavigate={navigate} />}
        {screen === 'InvestorProfile' && <InvestorProfileScreen onNavigate={navigate} />}
        {screen === 'DesignSystem' && (
          <DesignSystemScreen theme={theme} setTheme={setTheme} onNavigate={navigate} initialPage={dsPage} />
        )}
      </div>
    </div>
  );
}
