type SymbolName = 'store' | 'community' | 'radio' | 'library' | 'you';

export function MobileNavigationSymbol({ name }: {
  name: SymbolName;
}) {
  const stroke = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <svg className="mobile-dock-symbol" data-symbol={name} viewBox="0 0 24 24" aria-hidden="true">
      {name === 'store' && (
        <path fill="currentColor" fillRule="evenodd" d="M11 2.9a1.5 1.5 0 0 1 2 0l8.4 7.2a1 1 0 0 1-.7 1.8h-1.1v8a1.5 1.5 0 0 1-1.5 1.5H14v-6.2h-4v6.2H5.9a1.5 1.5 0 0 1-1.5-1.5v-8H3.3a1 1 0 0 1-.7-1.8Z" />
      )}
      {name === 'community' && (
        <g fill="currentColor">
          <ellipse cx="8" cy="6.6" rx="3.05" ry="3.7" />
          <ellipse cx="17.3" cy="7.1" rx="2.8" ry="3.4" />
          <path d="M1.7 20.3c0-4.1 2.8-7.1 6.3-7.1s6.3 3 6.3 7.1c0 .7-.4 1.1-1.1 1.1H2.8c-.7 0-1.1-.4-1.1-1.1Z" />
          <path d="M17.3 13c3.3 0 5.3 2.9 5.3 6.9v.5c0 .6-.4 1-1 1h-5.9c.1-.4.1-.8.1-1.2 0-2.8-.9-5.3-2.5-7 1.2-.2 2.6-.2 4-.2Z" />
        </g>
      )}
      {name === 'radio' && (
        <g>
          <g {...stroke}>
            <path d="M5.5 6.1 9.2 2.5" />
          </g>
          <path fill="currentColor" fillRule="evenodd" d="M5 7.5h14a2.7 2.7 0 0 1 2.7 2.7v8.6a2.7 2.7 0 0 1-2.7 2.7H5a2.7 2.7 0 0 1-2.7-2.7v-8.6A2.7 2.7 0 0 1 5 7.5Zm12.9 3.2a2.06 2.5 0 1 0 0 5 2.06 2.5 0 0 0 0-5ZM5.5 10.7a.7.7 0 0 0 0 1.4h6a.7.7 0 0 0 0-1.4Zm0 3a.7.7 0 0 0 0 1.4h6a.7.7 0 0 0 0-1.4Zm0 3a.7.7 0 0 0 0 1.4h6a.7.7 0 0 0 0-1.4Z" />
        </g>
      )}
      {name === 'library' && (
        <g>
          <path {...stroke} d="M7.8 2.9h8.4M6.2 5.7h11.6" />
          <rect x="4.2" y="7.8" width="15.6" height="13.6" rx="1.8" fill="currentColor" />
        </g>
      )}
      {name === 'you' && (
        <path fill="currentColor" fillRule="evenodd" d="M12 2.4a9.6 9.6 0 1 0 0 19.2 9.6 9.6 0 0 0 0-19.2ZM12 6.4a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Zm0 8.1c-3 0-5.1.9-6 2.5a7.8 7.8 0 0 0 12 0c-.9-1.6-3-2.5-6-2.5Z" />
      )}
    </svg>
  );
}
