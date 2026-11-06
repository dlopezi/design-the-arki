// PROTOTYPE: hand-drawn icons for every component type (current and planned). Throwaway; see prototype/component-icons branch.
import type { ReactNode } from 'react';

/** One 24×24 line glyph per component type, drawn with `currentColor`. */
const GLYPHS: Record<string, ReactNode> = {
  client: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7" /></>,
  loadBalancer: <><path d="M3 12h6M9 12l5-6h6M9 12h11M9 12l5 6h6" /><path d="M18 4l2 2-2 2M18 10l2 2-2 2M18 16l2 2-2 2" /></>,
  appServer: <><rect x="4" y="4" width="16" height="7" rx="1.5" /><rect x="4" y="13" width="16" height="7" rx="1.5" /><path d="M7.5 7.5h.01M7.5 16.5h.01M11 7.5h6M11 16.5h6" /></>,
  cache: <path d="M13 2 5 13h6l-1 9 8-11h-6l1-9z" />,
  database: <><ellipse cx="12" cy="5" rx="7" ry="2.5" /><path d="M5 5v14c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V5" /><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" /></>,
  queue: <><rect x="2.5" y="6" width="5" height="9" rx="1" /><rect x="9.5" y="6" width="5" height="9" rx="1" /><rect x="16.5" y="6" width="5" height="9" rx="1" /><path d="M3 19.5h18M18 17.5l2.5 2-2.5 2" /></>,
  worker: <><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="6.5" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></>,
  pubsub: <><circle cx="12" cy="12" r="2" /><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8" /></>,
  readReplica: <><ellipse cx="8" cy="5.5" rx="5" ry="2" /><path d="M3 5.5v10c0 1.1 2.2 2 5 2" /><ellipse cx="16" cy="9" rx="5" ry="2" /><path d="M11 9v9.5c0 1.1 2.2 2 5 2s5-.9 5-2V9M11 14c0 1.1 2.2 2 5 2s5-.9 5-2" /></>,
  sharding: <><rect x="5" y="3" width="14" height="5" rx="2.5" /><rect x="5" y="9.5" width="14" height="5" rx="2.5" /><rect x="5" y="16" width="14" height="5" rx="2.5" /></>,
  objectStorage: <><ellipse cx="12" cy="6" rx="8" ry="2.5" /><path d="M4 6l2 13.5c.2 1.1 2.8 2 6 2s5.8-.9 6-2L20 6" /></>,
  cdn: <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18M4.5 7.5h15M4.5 16.5h15" /></>,
  apiGateway: <><path d="M4 21V10a8 8 0 0 1 16 0v11" /><path d="M8 14h8M13 11l3 3-3 3" /></>,
  rateLimiter: <><path d="M3.5 17a8.5 8.5 0 1 1 17 0" /><path d="M12 17l4.5-5.5" /><circle cx="12" cy="17" r="1.3" /><path d="M6 17h1.5M16.5 17H18M12 8.5V10" /></>,
  dns: <><path d="M12 3v18" /><path d="M5 5.5h11l3 2.5-3 2.5H5z" /><path d="M19 13H8l-3 2.5L8 18h11z" /></>,
};

export const ALL_TYPES = Object.keys(GLYPHS);

/** Display names for types the game does not have yet. */
export const NAMES: Record<string, string> = {
  client: 'Client', loadBalancer: 'Load balancer', appServer: 'App server', cache: 'Cache', database: 'Database',
  queue: 'Message queue', worker: 'Workers', pubsub: 'Pub/sub', readReplica: 'Read replica', sharding: 'Sharding',
  objectStorage: 'Object storage', cdn: 'CDN', apiGateway: 'API gateway', rateLimiter: 'Rate limiter', dns: 'DNS',
};

type Role = { name: string; color: string };
const ROLES: Record<string, Role> = {
  client: { name: 'Client', color: '#8a9bb8' },
  edge: { name: 'Edge', color: '#4f8ef7' },
  app: { name: 'Application', color: '#34b97a' },
  data: { name: 'Data', color: '#9b6bff' },
  cache: { name: 'Cache', color: '#f59e0b' },
  async: { name: 'Async', color: '#e6c229' },
  network: { name: 'Network', color: '#22b8cf' },
};
const ROLE_OF: Record<string, keyof typeof ROLES> = {
  client: 'client', loadBalancer: 'edge', appServer: 'app', cache: 'cache', database: 'data',
  queue: 'async', worker: 'async', pubsub: 'async', readReplica: 'data', sharding: 'data', objectStorage: 'data',
  cdn: 'network', apiGateway: 'network', rateLimiter: 'network', dns: 'network',
};
export const roleOf = (type: string): Role => ROLES[ROLE_OF[type] ?? 'client']!;

export function Glyph({ type, size = 24, stroke = 1.75 }: { type: string; size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {GLYPHS[type] ?? <circle cx="12" cy="12" r="8" />}
    </svg>
  );
}

export type Mood = 'calm' | 'busy' | 'stressed' | 'down';
export const moodOf = (load: number | null, down = false): Mood =>
  down ? 'down' : load === null ? 'calm' : load >= 0.9 ? 'stressed' : load >= 0.7 ? 'busy' : 'calm';

/** Variant C: a small character in the role colour, the glyph as a badge on its head, and a face that follows the load. */
export function Character({ type, mood = 'calm', size = 48 }: { type: string; mood?: Mood; size?: number }) {
  const color = mood === 'down' ? '#5b6577' : roleOf(type).color;
  const ink = '#13213a';
  return (
    <svg className={`vc-char mood-${mood}`} width={size} height={size * 1.1} viewBox="0 0 48 53" aria-hidden="true">
      <ellipse cx="24" cy="50.5" rx="13" ry="2.2" fill="#000" opacity=".28" />
      <rect x="6" y="12" width="36" height="37" rx="15" fill={color} />
      <rect x="9" y="15" width="30" height="10" rx="5" fill="#fff" opacity=".18" />
      <circle cx="24" cy="11" r="9.5" fill="#fff" stroke={color} strokeWidth="2" />
      <g transform="translate(16.5 3.5) scale(.625)" color={ink}><Glyph type={type} stroke={2.4} /></g>
      <g fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round">
        {mood === 'calm' && <><circle cx="18" cy="31" r="2.3" fill={ink} stroke="none" /><circle cx="30" cy="31" r="2.3" fill={ink} stroke="none" /><path d="M19 37.5q5 4.5 10 0" /></>}
        {mood === 'busy' && <><path d="M15.5 31h5M27.5 31h5M15.5 27.5l5 1.5M32.5 27.5l-5 1.5" /><path d="M20 39h8" /></>}
        {mood === 'stressed' && <>
          <circle cx="18" cy="31" r="3.4" fill="#fff" strokeWidth="1.6" /><circle cx="30" cy="31" r="3.4" fill="#fff" strokeWidth="1.6" />
          <circle cx="18" cy="31.5" r="1.4" fill={ink} stroke="none" /><circle cx="30" cy="31.5" r="1.4" fill={ink} stroke="none" />
          <ellipse cx="24" cy="40" rx="3.2" ry="2.6" fill={ink} stroke="none" />
          <path d="M39.5 20c-1.6 2.4-2.4 3.8-2.4 5a2.4 2.4 0 0 0 4.8 0c0-1.2-.8-2.6-2.4-5z" fill="#8fd3ff" stroke="none" />
        </>}
        {mood === 'down' && <><path d="M15.5 28.5l5 5M20.5 28.5l-5 5M27.5 28.5l5 5M32.5 28.5l-5 5" /><path d="M19 41q5-4 10 0" /></>}
      </g>
    </svg>
  );
}
