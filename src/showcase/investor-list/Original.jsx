import { Avatar, Badge, Button, Card, Checkbox, Tabs } from '../../components/index.jsx';
import Icon from '../../components/Icon.jsx';
import { Sidebar, Topbar } from '../../components/Shell.jsx';

const rows = [
  ['Baker France', 'bakerfrance@gmail.com', 'Baker France', 'positive', 'Fully Funded', 100000, 100000, 100000],
  ['Tianzhu Thompson-Brustar', 'tianzhuthompson-brusstar@gmail.com', 'Tianzhu LLC', 'positive', 'Fully Funded', 100000, 100000, 100000],
  ['Pepita Martinez-Fonts', 'pepitamartinez-fonts@gmail.com', 'Pepita Martinez-Fonts', 'warning', 'Needs to fund', 100000, 0, 100000],
  ['Liang Wei Capital', 'liang@weicap.co', 'Wei Capital LLC', 'info', 'Drafted', 50000, 0, 50000],
  ['Aurora Klein', 'aurora.k@kvg.fund', 'Klein Ventures Group', 'positive', 'Fully Funded', 250000, 250000, 250000],
  ['Theo Marchetti', 'theo@marchetti.co', 'Theo Marchetti', 'warning', 'Needs to respond', 75000, 0, 75000],
];

export default function InvestorListScreen({ onNavigate, isMobile, mobileNavOpen, onToggleMobileNav, onCloseMobileNav }) {
  return (
    <div style={{ display: 'flex', height: '100%', background: 'var(--bg-surface)' }}>
      <Sidebar active="Lead" onNavigate={onNavigate}
        isMobile={isMobile} isOpen={mobileNavOpen} onClose={onCloseMobileNav} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Topbar
          title="Baker LLC"
          status="Fundraising"
          secondary={<Button variant="secondary" icon="search">Search</Button>}
          primary={<Button variant="primary">Close investment</Button>}
          isMobile={isMobile}
          onToggleNav={onToggleMobileNav}
        />
        <div style={{ padding: isMobile ? '16px 12px' : '24px 32px', overflow: 'auto', flex: 1 }}>
          <Card style={{ marginBottom: 24 }}>
            <div style={{
              padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 8,
              borderBottom: '1px solid var(--border-subtle)',
            }}>
              <Icon name="clock" size={16} style={{ color: 'var(--fg-muted)' }} />
              <span className="t-body-sm" style={{ textDecoration: 'underline', textUnderlineOffset: 3, color: 'var(--fg-default)' }}>48 days to fund</span>
              <div style={{ flex: 1 }} />
              <Button variant="secondary" size="sm" icon="calc">Calculations</Button>
            </div>
            <div className="sd-stat-grid" style={{ gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(6, 1fr)' }}>
              {[
                ['Invited', '$100,000', null],
                ['Signed', '$200,000', '$1,000,000 to go'],
                ['Able to Close', '$100,000', null],
                ['Able to Send', '$94,500', null],
                ['Closed', '$0', '/ $1,000,000'],
                ['Sent to Target', '$0', '/ $950,000'],
              ].map(([l, v, s]) => (
                <div key={l} className="sd-stat">
                  <div className="sd-stat-label">{l}</div>
                  <div className="sd-stat-value">{v}</div>
                  {s ? <div className="sd-stat-sub">{s}</div> : null}
                </div>
              ))}
            </div>
          </Card>

          <div style={{ overflowX: 'auto' }}>
            <Tabs items={['Checklist', 'Investment Info', 'Investors', 'Updates', 'Expenses']} value="Investors" onChange={() => {}} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0 20px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                <h2 className="t-h3" style={{ margin: 0 }}>Investors</h2>
                <span className="t-body-sm fg-muted">3/249 investors on cap table</span>
                <Icon name="info" size={14} style={{ color: 'var(--fg-muted)' }} />
              </div>
            </div>
            <div style={{ flex: 1 }} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Button variant="secondary" icon="search">Search</Button>
              <Button variant="secondary" icon="filter">Filter</Button>
              <Button variant="secondary">Manage investor links</Button>
              <Button variant="primary" icon="plus">Add investor</Button>
            </div>
          </div>

          <div className="sd-crumbs" style={{ marginBottom: 16, overflowX: 'auto', whiteSpace: 'nowrap', paddingBottom: 4 }}>
            <span className="crumb is-active">All</span><Icon name="chev" size={14} className="sep" />
            <span className="crumb">Drafts</span><Icon name="chev" size={14} className="sep" />
            <span className="crumb">Needs to respond</span><Icon name="chev" size={14} className="sep" />
            <span className="crumb">Needs to fund</span><Icon name="chev" size={14} className="sep" />
            <span className="crumb">Over-funded</span><Icon name="chev" size={14} className="sep" />
            <span className="crumb">Able to close</span><Icon name="chev" size={14} className="sep" />
            <span className="crumb">Closed</span>
          </div>

          <Card style={{ overflowX: 'auto' }}>
            <table className="sd-table" style={{ minWidth: isMobile ? 720 : undefined }}>
              <thead>
                <tr>
                  <th style={{ width: 36 }}><Checkbox /></th>
                  <th>Investor</th>
                  <th>Investing as</th>
                  <th>Status</th>
                  <th className="num" style={{ textAlign: 'right' }}>Commitment</th>
                  <th className="num" style={{ textAlign: 'right' }}>Balance</th>
                  <th className="num" style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td><Checkbox /></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Avatar initials={r[0].split(' ').map(w => w[0]).slice(0, 2).join('')} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 500 }}>{r[0]}</div>
                          <div className="t-caption fg-muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>{r[1]}</div>
                        </div>
                      </div>
                    </td>
                    <td>{r[2]}</td>
                    <td><Badge variant={r[3]} dot={r[3] !== 'positive'}>{r[4]}</Badge></td>
                    <td className="num" style={{ textAlign: 'right', fontWeight: 500 }}>${r[5].toLocaleString()}</td>
                    <td className="num" style={{ textAlign: 'right', color: r[6] ? 'var(--fg-default)' : 'var(--fg-subtle)' }}>${r[6].toLocaleString()}</td>
                    <td className="num" style={{ textAlign: 'right', color: 'var(--fg-muted)' }}>${r[7].toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </div>
    </div>
  );
}
