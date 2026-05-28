import { useEffect, useState } from 'react';

export const MOBILE_BP = 768;

export function useIsMobile(bp = MOBILE_BP) {
  const get = () => typeof window !== 'undefined' && window.innerWidth <= bp;
  const [is, setIs] = useState(get);
  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${bp}px)`);
    const onChange = (e) => setIs(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [bp]);
  return is;
}
