import { SearchField } from '../../../components/index.jsx';
import Icon from '../../../components/Icon.jsx';
import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

export default function NavigationPage() {
  return (
    <DocSection id="navigation" title="Navigation chrome" desc="Sidebar nav, breadcrumb filter, and search field">
      <Specimen label="SIDEBAR NAV" name="Nav items" span={6} block spec={<Token>.sd-nav-item · .is-active</Token>}>
        <div className="sd-nav" style={{ padding: 0, maxWidth: 220 }}>
          <div className="sd-nav-item is-active"><span className="sd-nav-icon"><Icon name="home" size={18} /></span>Dashboard</div>
          <div className="sd-nav-item"><span className="sd-nav-icon"><Icon name="lead" size={18} /></span>Lead</div>
          <div className="sd-nav-item"><span className="sd-nav-icon"><Icon name="docs" size={18} /></span>Documents</div>
        </div>
      </Specimen>
      <Specimen label="BREADCRUMB" name="Filter breadcrumb" span={6} block spec={<Token>.sd-crumbs</Token>}>
        <div className="sd-crumbs">
          <span className="crumb is-active">All</span><Icon name="chev" size={14} style={{ color: 'var(--fg-subtle)', opacity: 0.6 }} />
          <span className="crumb">Drafts</span><Icon name="chev" size={14} style={{ color: 'var(--fg-subtle)', opacity: 0.6 }} />
          <span className="crumb">Needs to fund</span><Icon name="chev" size={14} style={{ color: 'var(--fg-subtle)', opacity: 0.6 }} />
          <span className="crumb">Closed</span>
        </div>
      </Specimen>
      <Specimen label="SEARCH" name="Search field" span={6} block spec={<Token>shortcut="⌘K"</Token>}>
        <SearchField />
      </Specimen>
      <Specimen label="DIVIDER" name="Divider" span={6} block spec={<Token>.sd-divider</Token>}>
        <div className="t-body-sm">Above the line</div>
        <hr className="sd-divider" style={{ margin: '12px 0' }} />
        <div className="t-body-sm">Below the line</div>
      </Specimen>
    </DocSection>
  );
}
