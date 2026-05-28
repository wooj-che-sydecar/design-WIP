import { useEffect, useState } from 'react';
import { Button, Tabs } from '../components/index.jsx';
import { DocCanvas, DocControls } from '../docs/DocKit.jsx';
import AuditBoard from './AuditScreen.jsx';
import ComponentsBoard from './ComponentsScreen.jsx';
import FoundationsBoard from './FoundationsScreen.jsx';

const META = {
  Foundations: {
    title: 'Foundations',
    subtitle: 'Tokens that everything else is built from — color, type, spacing, radii, and elevation.',
  },
  Components: {
    title: 'Components',
    subtitle: 'Everything assembled from the foundations. Each specimen shows the variants and states you can use today.',
  },
  Audit: {
    title: 'Audit',
    subtitle: 'Where the current product stands today, and how each piece maps onto this system.',
  },
};

export default function DesignSystemScreen({ theme, setTheme, onNavigate, initialPage = 'Components' }) {
  const [page, setPage] = useState(initialPage);
  const [density, setDensity] = useState('balanced'); // data-typescale
  const [radius, setRadius] = useState('default');    // data-radius

  // Density & radius are docs-only previews: apply to <html> while mounted,
  // clear on unmount so the product screens keep their defaults.
  useEffect(() => {
    const root = document.documentElement;
    if (density === 'balanced') root.removeAttribute('data-typescale');
    else root.setAttribute('data-typescale', density);
    return () => root.removeAttribute('data-typescale');
  }, [density]);

  useEffect(() => {
    const root = document.documentElement;
    if (radius === 'default') root.removeAttribute('data-radius');
    else root.setAttribute('data-radius', radius);
    return () => root.removeAttribute('data-radius');
  }, [radius]);

  const meta = META[page];

  return (
    <DocCanvas
      title={meta.title}
      subtitle={meta.subtitle}
      controls={
        <DocControls
          theme={theme} setTheme={setTheme}
          density={density} setDensity={setDensity}
          radius={radius} setRadius={setRadius}
        />
      }
      tabs={
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Tabs items={['Foundations', 'Components', 'Audit']} value={page} onChange={setPage} />
          <div style={{ flex: 1 }} />
          <Button variant="ghost" size="sm" onClick={() => onNavigate && onNavigate('Dashboard')}>← Back to app</Button>
        </div>
      }
    >
      {page === 'Foundations' && <FoundationsBoard />}
      {page === 'Components' && <ComponentsBoard />}
      {page === 'Audit' && <AuditBoard />}
    </DocCanvas>
  );
}
