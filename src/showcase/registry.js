import DashboardEmpty   from './dashboard/EmptyState.jsx';
import InvestorList     from './investor-list/Original.jsx';
import InvestorProfile  from './investor-profile/Original.jsx';
import FeesOriginal     from './fees/Original.jsx';
import CreateSPVWizard  from './create-spv/Wizard.jsx';
import CalculatorOrig   from './calculator/Original.jsx';

/* ──────────────────────────────────────────────────────────────────────────
   SHOWCASES is the single source of truth for the Showcase rail group.
   Each entry is ONE thing in the app — the rail surfaces these directly.
   `iterations` holds design variations of THAT thing; the in-frame pill bar
   only appears when an entry has more than one. Add new variations here.
   ────────────────────────────────────────────────────────────────────────── */

export const SHOWCASES = [
  {
    slug: 'dashboard',
    title: 'Dashboard',
    subtitle: 'How the landing surface presents state.',
    iterations: [
      { slug: 'empty', label: 'Empty state', component: DashboardEmpty },
    ],
  },
  {
    slug: 'investor-list',
    title: 'Investor list',
    subtitle: 'How investors are surfaced in aggregate.',
    iterations: [
      { slug: 'original', label: 'Original', component: InvestorList },
    ],
  },
  {
    slug: 'investor-profile',
    title: 'Investor profile',
    subtitle: 'A single investor in detail.',
    iterations: [
      { slug: 'original', label: 'Original', component: InvestorProfile },
    ],
  },
  {
    slug: 'fees',
    title: 'Fees',
    subtitle: 'How the fees screen is presented.',
    iterations: [
      { slug: 'original', label: 'Original', component: FeesOriginal },
    ],
  },
  {
    slug: 'create-spv',
    title: 'Create SPV',
    subtitle: 'The SPV creation wizard.',
    iterations: [
      { slug: 'wizard', label: 'Wizard', component: CreateSPVWizard },
    ],
  },
  {
    slug: 'calculator',
    title: 'Calculator',
    subtitle: 'Estimates scratchpad for shaping a close — investors, fees, target.',
    iterations: [
      { slug: 'original', label: 'Original', component: CalculatorOrig },
    ],
  },
];

export function findShowcase(slug) {
  return SHOWCASES.find(s => s.slug === slug);
}

export function findIteration(showcase, iterationSlug) {
  if (!showcase) return null;
  const target = iterationSlug && showcase.iterations.find(i => i.slug === iterationSlug);
  return target || showcase.iterations[0];
}
