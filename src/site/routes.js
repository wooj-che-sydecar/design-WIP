import OverviewPage from './pages/OverviewPage.jsx';

import ColorPage       from './pages/foundations/ColorPage.jsx';
import TypographyPage  from './pages/foundations/TypographyPage.jsx';
import SpacingPage     from './pages/foundations/SpacingPage.jsx';
import RadiiPage       from './pages/foundations/RadiiPage.jsx';
import ElevationPage   from './pages/foundations/ElevationPage.jsx';
import IconographyPage from './pages/foundations/IconographyPage.jsx';

import ButtonPage     from './pages/components/ButtonPage.jsx';
import FieldInputPage from './pages/components/FieldInputPage.jsx';
import SelectPage     from './pages/components/SelectPage.jsx';
import SelectionPage  from './pages/components/SelectionPage.jsx';
import BadgePage      from './pages/components/BadgePage.jsx';
import AvatarPage     from './pages/components/AvatarPage.jsx';
import TabsPage       from './pages/components/TabsPage.jsx';
import CardPage       from './pages/components/CardPage.jsx';
import TablePage      from './pages/components/TablePage.jsx';
import NavigationPage from './pages/components/NavigationPage.jsx';

import EmptyStatesPage from './pages/patterns/EmptyStatesPage.jsx';
import FormsPage       from './pages/patterns/FormsPage.jsx';
import TablesPage      from './pages/patterns/TablesPage.jsx';
import WizardsPage     from './pages/patterns/WizardsPage.jsx';

import AuditPage     from './pages/resources/AuditPage.jsx';
import FigmaPage     from './pages/resources/FigmaPage.jsx';
import ChangelogPage from './pages/resources/ChangelogPage.jsx';

import TypePairingsPage from './pages/sandbox/TypePairingsPage.jsx';

import ShowcaseFrame from '../showcase/ShowcaseFrame.jsx';
import { SHOWCASES } from '../showcase/registry.js';

/* ──────────────────────────────────────────────────────────────────────────
   Site IA — the single source of truth for the left rail and the URL space.
   `path` is the hash route. `page` is the component to render. `showcase`
   marks a route whose subroute (e.g. /showcase/fees/dense-table) feeds back
   into the page as `subroute`, and that suppresses the site chrome. Showcase
   rows are generated from `src/showcase/registry.js` so the rail, the URL
   space, and the frame can't drift.
   ────────────────────────────────────────────────────────────────────────── */

export const ROUTES = [
  {
    group: 'Overview',
    items: [
      { path: '/', title: 'Overview', page: OverviewPage, fullBleed: true },
    ],
  },
  {
    group: 'Foundations',
    items: [
      { path: '/foundations/color',        title: 'Color',        page: ColorPage,        subtitle: 'Primitives mapped to semantic tokens that re-resolve per theme.' },
      { path: '/foundations/typography',   title: 'Typography',   page: TypographyPage,   subtitle: 'GT America across the UI, with a Gestura serif scale alongside — three density modes.' },
      { path: '/foundations/spacing',      title: 'Spacing',      page: SpacingPage,      subtitle: '4-based scale used everywhere layout decisions get made.' },
      { path: '/foundations/radii',        title: 'Radii',        page: RadiiPage,        subtitle: 'Corner radius scale and stroke weights.' },
      { path: '/foundations/elevation',    title: 'Elevation',    page: ElevationPage,    subtitle: 'The only depth source — five steps of shadow.' },
      { path: '/foundations/iconography',  title: 'Iconography',  page: IconographyPage,  subtitle: 'A line-glyph set on a 24×24 grid.' },
    ],
  },
  {
    group: 'Components',
    items: [
      { path: '/components/button',       title: 'Button',              page: ButtonPage,     subtitle: 'Variants, sizes, icons, and states.' },
      { path: '/components/field',        title: 'Field & Input',       page: FieldInputPage, subtitle: 'Labeled text capture with help and error states.' },
      { path: '/components/select',       title: 'Select',              page: SelectPage,     subtitle: 'Single-choice dropdown.' },
      { path: '/components/selection',    title: 'Selection controls',  page: SelectionPage,  subtitle: 'Checkbox, radio, segmented option, and radio card.' },
      { path: '/components/badge',        title: 'Badge',               page: BadgePage,      subtitle: 'Status and inline labels.' },
      { path: '/components/avatar',       title: 'Avatar & user pill',  page: AvatarPage,     subtitle: 'Person identity at three sizes.' },
      { path: '/components/tabs',         title: 'Tabs',                page: TabsPage,       subtitle: 'Switch between sibling views within a screen.' },
      { path: '/components/card',         title: 'Card',                page: CardPage,       subtitle: 'A surface for grouping related content.' },
      { path: '/components/table',        title: 'Table & stat',        page: TablePage,      subtitle: 'Tables and stat blocks.' },
      { path: '/components/navigation',   title: 'Navigation chrome',   page: NavigationPage, subtitle: 'Sidebar nav, breadcrumb filter, search field.' },
    ],
  },
  {
    group: 'Patterns',
    items: [
      { path: '/patterns/empty-states', title: 'Empty states', page: EmptyStatesPage, subtitle: 'How to handle absence — first run, no results, no permission, no data yet.' },
      { path: '/patterns/forms',        title: 'Forms',        page: FormsPage,       subtitle: 'How fields, validation, and submission compose into a complete form.' },
      { path: '/patterns/tables',       title: 'Tables',       page: TablesPage,      subtitle: 'Investor lists, capital tables, line items.' },
      { path: '/patterns/wizards',      title: 'Wizards',      page: WizardsPage,     subtitle: 'Multi-step flows guided to a single outcome.' },
    ],
  },
  {
    group: 'Resources',
    items: [
      { path: '/resources/audit',     title: 'Audit',         page: AuditPage,     subtitle: 'Where the current product stands today, and how each piece maps onto this system.' },
      { path: '/resources/figma',     title: 'Figma export',  page: FigmaPage,     subtitle: 'How the code’s primitive tokens become Figma variables.' },
      { path: '/resources/changelog', title: 'Changelog',     page: ChangelogPage, subtitle: 'Versioned record of breaking and non-breaking changes.' },
    ],
  },
  {
    group: 'Sandbox',
    items: [
      { path: '/sandbox/type-pairings', title: 'Type pairings', page: TypePairingsPage, subtitle: 'A scratch surface for trying font pairings live — scoped, never global.' },
    ],
  },
  {
    group: 'Showcase',
    items: SHOWCASES.map(s => ({
      path: `/showcase/${s.slug}`,
      title: s.title,
      page: ShowcaseFrame,
      showcase: true,
      showcaseSlug: s.slug,
      subtitle: s.subtitle,
    })),
  },
];

/* Flat lookup helpers, derived from ROUTES. */
export const FLAT_ROUTES = ROUTES.flatMap(g => g.items);

export function findRoute(path) {
  // Showcase routes are /showcase/<thing>, with an optional /<iteration>
  // subroute fed back into the page. Match the base exactly or with a `/`
  // boundary so distinct slugs (e.g. investor-list vs. investor-profile)
  // never collide via startsWith.
  const showcase = FLAT_ROUTES.find(r => r.showcase && (
    path === r.path || path.startsWith(`${r.path}/`)
  ));
  if (showcase) {
    const subroute = path.slice(showcase.path.length).replace(/^\//, '') || null;
    return { route: showcase, subroute };
  }
  return { route: FLAT_ROUTES.find(r => r.path === path) || FLAT_ROUTES[0], subroute: null };
}

/* Backward-compat: legacy ?screen= deep links map to the new hash routes. */
export const LEGACY_SCREEN_MAP = {
  dashboard:        '/showcase/dashboard',
  lead:             '/showcase/investor-list',
  createspv:        '/showcase/create-spv',
  fees:             '/showcase/fees',
  investorprofile:  '/showcase/investor-profile',
  ds:               '/',
  designsystem:     '/',
  components:       '/components/button',
  foundations:      '/foundations/color',
  audit:            '/resources/audit',
};
