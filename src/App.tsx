import { useEffect, useState } from 'react';
import Home from './pages/Home';
import Practice from './pages/Practice';
import { loadVerses, saveVerses, type SavedVerse } from './lib/storage';

export default function App() {
  const [verses, setVerses] = useState<SavedVerse[]>(loadVerses);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => saveVerses(verses), [verses]);

  const update = (id: string, patch: Partial<SavedVerse>) =>
    setVerses((vs) => vs.map((v) => (v.id === id ? { ...v, ...patch } : v)));

  const active = verses.find((v) => v.id === activeId);

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => setActiveId(null)}>
          memorize<span>verses</span>
        </button>
      </header>
      <main>
        {active ? (
          <Practice
            key={active.id}
            verse={active}
            onUpdate={(patch) => update(active.id, patch)}
            onExit={() => setActiveId(null)}
          />
        ) : (
          <Home
            verses={verses}
            onAdd={(v) => {
              setVerses((vs) => [v, ...vs]);
              setActiveId(v.id);
            }}
            onOpen={setActiveId}
            onDelete={(id) => setVerses((vs) => vs.filter((v) => v.id !== id))}
          />
        )}
      </main>
    </div>
  );
}
