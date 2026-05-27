export const iconNames = [
  'home', 'lead', 'docs', 'tax', 'team', 'learn', 'legal', 'clock', 'calc',
  'search', 'plus', 'chev', 'chevD', 'arrowR', 'info', 'filter', 'check',
  'upload', 'spark', 'user', 'bell', 'bookmark', 'note', 'sparkle', 'eye',
  'eyeOff', 'docUp',
];

export default function Icon({ name, size = 18, stroke = 1.6, style }) {
  const paths = {
    home: <path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-4.5v-6h-7v6H4a1 1 0 0 1-1-1z" />,
    lead: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M7 6V4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V6" /><path d="M3 12h18" /></>,
    docs: <><path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5"/></>,
    tax:  <><path d="M3 7h18"/><path d="M5 7v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7"/><path d="M9 4h6l1 3H8z"/><path d="M12 12v4"/><path d="M10 14h4"/></>,
    team: <><circle cx="9" cy="9" r="3.5"/><path d="M3 19a6 6 0 0 1 12 0"/><path d="M16 6.5a3 3 0 1 1 0 5"/><path d="M16 14c2.5 0 5 1.5 5 5"/></>,
    learn:<><path d="M3 5.5A1.5 1.5 0 0 1 4.5 4H11v15H4.5A1.5 1.5 0 0 1 3 17.5z"/><path d="M21 5.5A1.5 1.5 0 0 0 19.5 4H13v15h6.5a1.5 1.5 0 0 0 1.5-1.5z"/></>,
    legal:<><path d="M12 3v18"/><path d="M6 8l-3 8c0 1.5 1.5 2.5 3 2.5s3-1 3-2.5z"/><path d="M18 8l-3 8c0 1.5 1.5 2.5 3 2.5s3-1 3-2.5z"/><path d="M5 6h14"/></>,
    clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    calc: <><rect x="5" y="3" width="14" height="18" rx="2"/><rect x="8" y="6" width="8" height="3" rx=".5"/><path d="M9 13h.01M12 13h.01M15 13h.01M9 16h.01M12 16h.01M15 16h.01"/></>,
    search:<><circle cx="11" cy="11" r="6.5"/><path d="m20 20-3.5-3.5"/></>,
    plus: <><path d="M12 5v14"/><path d="M5 12h14"/></>,
    chev: <path d="m9 6 6 6-6 6"/>,
    chevD:<path d="m6 9 6 6 6-6"/>,
    arrowR:<><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="8" r=".8" fill="currentColor" stroke="none"/></>,
    filter:<path d="M3 5h18l-7 9v6l-4-2v-4z"/>,
    check:<path d="m5 12 4 4 10-10"/>,
    upload:<><path d="M12 3v13"/><path d="m7 8 5-5 5 5"/><path d="M5 21h14"/></>,
    spark: <><path d="M12 3v6"/><path d="M12 15v6"/><path d="M3 12h6"/><path d="M15 12h6"/><path d="m5.5 5.5 4 4"/><path d="m14.5 14.5 4 4"/><path d="m18.5 5.5-4 4"/><path d="m9.5 14.5-4 4"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    bell: <><path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 6 2 7H4c.5-1 2-3 2-7z"/><path d="M10 19a2 2 0 0 0 4 0"/></>,
    bookmark:<path d="M6 4h12v17l-6-4-6 4z"/>,
    note: <><path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h4"/></>,
    sparkle:<><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M19 14l.7 1.8L22 17l-2.3.8L19 20l-.7-2.2L16 17l2.3-1.2z"/></>,
    eye:  <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></>,
    eyeOff:<><path d="M3 3l18 18"/><path d="M10.5 5.2A10.5 10.5 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.7 4.6"/><path d="M6.4 6.4A17.5 17.5 0 0 0 2 12s3.5 7 10 7a10.5 10.5 0 0 0 5.3-1.4"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></>,
    docUp:<><path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5"/><path d="M12 12v6"/><path d="m9 15 3-3 3 3"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24"
         fill="none" stroke="currentColor" strokeWidth={stroke}
         strokeLinecap="round" strokeLinejoin="round" style={style}>
      {paths[name] || null}
    </svg>
  );
}
