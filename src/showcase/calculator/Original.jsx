import CalculatorScaffold from './CalculatorScaffold.jsx';
import CalculationsModal from './CalculationsModal.jsx';

/* ──────────────────────────────────────────────────────────────────────────
   Calculator — Original (baseline "before"). The shared scaffold owns the Lead
   page, setup wizard, and scratchpad state; this iteration renders the original
   Calculations modal (left rail + right tabs, Sydecar/Mgmt as separate columns,
   Total far-right). Kept as the comparison point for strategies A/B/C.
   ────────────────────────────────────────────────────────────────────────── */

export default function CalculatorOriginal(props) {
  return <CalculatorScaffold Calc={CalculationsModal} {...props} />;
}
