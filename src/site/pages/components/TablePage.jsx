import { Avatar, Badge } from '../../../components/index.jsx';
import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

const ROWS = [
  ['Baker France',          'Baker France',            'positive', 'Fully Funded',  100000],
  ['Pepita Martinez-Fonts', 'Pepita Martinez-Fonts',   'warning',  'Needs to fund', 100000],
  ['Liang Wei Capital',     'Wei Capital LLC',         'info',     'Drafted',        50000],
];

const STAT = (
  <div className="sd-stat" style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 16 }}>
    <div className="sd-stat-label">Signed</div>
    <div className="sd-stat-value">$200,000</div>
    <div className="sd-stat-sub">$1,000,000 to go</div>
  </div>
);

export default function TablePage() {
  return (
    <DocSection id="data" title="Data display" desc="Tables and stats">
      <Specimen label="TABLE" name="Data table" span={8} block spec={<Token>.sd-table</Token>}>
        <table className="sd-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>Investor</th>
              <th>Investing as</th>
              <th>Status</th>
              <th className="num" style={{ textAlign: 'right' }}>Commitment</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={i}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar initials={r[0].split(' ').map(w => w[0]).slice(0, 2).join('')} />
                    <span style={{ fontWeight: 500 }}>{r[0]}</span>
                  </div>
                </td>
                <td>{r[1]}</td>
                <td><Badge variant={r[2]} dot={r[2] !== 'positive'}>{r[3]}</Badge></td>
                <td className="num" style={{ textAlign: 'right', fontWeight: 500 }}>${r[4].toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Specimen>
      <Specimen label="STAT" name="Stat block" span={4} block spec={<Token>.sd-stat</Token>}>
        {STAT}
      </Specimen>
    </DocSection>
  );
}
