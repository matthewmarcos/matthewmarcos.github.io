import { Link } from 'react-router-dom';

type Card = {
  to: string;
  emoji: string;
  title: string;
  blurb: string;
  tags: string[];
  inspiredBy?: string;
  external?: boolean;
};

const GAMES: Card[] = [
  {
    // Link straight to the file: the Vite dev server's SPA fallback hijacks a
    // bare "/poop-patrol/" directory request and serves the app shell instead.
    to: '/poop-patrol/index.html',
    emoji: '💩',
    title: 'Poop Patrol',
    blurb: 'Splat-em-up chaos. Patrol the streets and clean up.',
    tags: ['arcade', 'reflex'],
    inspiredBy: 'Damn Birds 1 (mofunzone)',
    external: true,
  },
  {
    to: '/bro-squad/index.html',
    emoji: '🤙',
    title: 'Bro Squad',
    blurb: 'Twin-stick permadeath runs across procedural islands, Bro in tow.',
    tags: ['twin-stick', 'roguelite'],
    inspiredBy: 'Gun Bros (early iOS)',
    external: true,
  },
  {
    to: '/lights-out',
    emoji: '💡',
    title: 'Lights Out',
    blurb: 'Flip the grid to all-off. Watch it auto-solve or ask for a hint.',
    tags: ['puzzle', 'GF(2)'],
  },
  {
    to: '/sliding',
    emoji: '🧩',
    title: 'Sliding Puzzle',
    blurb: 'Classic 8/15-puzzle. Solve it yourself or let A* drive.',
    tags: ['puzzle', 'A*'],
  },
  {
    to: '/tic-tac-toe',
    emoji: '⭕',
    title: 'Tic-Tac-Toe',
    blurb: 'Play the unbeatable minimax computer. Good luck.',
    tags: ['minimax', 'AI'],
  },
  {
    to: '/kapuluan/index.html',
    emoji: '🌋',
    title: 'Kapuluan',
    blurb: 'Fly over a 3D Philippines. Find its food, peaks, peoples and landmarks.',
    tags: ['3D map', 'learn'],
    external: true,
  },
];

const TOOLS: Card[] = [
  {
    to: '/sliding-solver',
    emoji: '🔢',
    title: 'Sliding Solver',
    blurb: 'Type any board, get the exact list of tiles to click.',
    tags: ['tool', 'IDA*'],
  },
];

function CardLink({ card }: { card: Card }) {
  const inner = (
    <>
      <div style={{ fontSize: '2.6rem' }}>{card.emoji}</div>
      <h2 style={{ fontSize: '1.3rem', margin: '0.85rem 0 0.35rem' }}>{card.title}</h2>
      <p className="status" style={{ margin: 0 }}>
        {card.blurb}
      </p>
      <div style={{ marginTop: '0.9rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
        {card.tags.map((t) => (
          <span key={t} style={{ fontSize: '0.7rem', color: 'var(--accent2)' }}>
            #{t}
          </span>
        ))}
      </div>
      {card.inspiredBy && (
        <p
          style={{
            margin: '0.6rem 0 0',
            fontSize: '0.7rem',
            fontStyle: 'italic',
            color: 'var(--muted)',
          }}
        >
          inspired by {card.inspiredBy}
        </p>
      )}
    </>
  );
  const style = {
    background: 'var(--card)',
    border: '1px solid rgba(255,61,240,0.18)',
    borderRadius: '18px',
    padding: '1.4rem',
    textDecoration: 'none',
    color: 'inherit',
    display: 'block',
  } as const;
  return card.external ? (
    <a href={card.to} style={style}>
      {inner}
    </a>
  ) : (
    <Link to={card.to} style={style}>
      {inner}
    </Link>
  );
}

function Section({ title, cards }: { title: string; cards: Card[] }) {
  return (
    <section style={{ marginBottom: '2.5rem' }}>
      <div
        className="pixel"
        style={{
          fontSize: '0.75rem',
          letterSpacing: '1.5px',
          color: 'var(--accent2)',
          textShadow: '0 0 12px rgba(0,240,255,0.5)',
          marginBottom: '1rem',
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {cards.map((c) => (
          <CardLink key={c.to} card={c} />
        ))}
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <div className="wrap">
      <header style={{ textAlign: 'center', marginBottom: 'clamp(2rem, 6vw, 3.5rem)' }}>
        <div className="pixel" style={{ color: 'var(--accent2)', fontSize: '0.7rem' }}>
          ▶ INSERT COIN
        </div>
        <h1 style={{ fontSize: 'clamp(1.6rem, 6vw, 3rem)', margin: '1rem 0 0.6rem' }}>
          Matthew's Arcade
        </h1>
        <p className="status">A pile of vibe-coded games. Now with solvers.</p>
      </header>
      <main>
        <Section title="▸ GAMES" cards={GAMES} />
        <Section title="▸ GAMING TOOLS" cards={TOOLS} />
      </main>
      <footer
        style={{
          marginTop: '3rem',
          textAlign: 'center',
          color: 'var(--muted)',
          fontSize: '0.85rem',
        }}
      >
        Built for fun · hosted on GitHub Pages
      </footer>
    </div>
  );
}
