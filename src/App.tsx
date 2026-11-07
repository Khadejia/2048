import { useCallback, useRef, useState } from 'react';
import { Board } from './components/Board';
import { ConfirmResize } from './components/ConfirmResize';
import { Onboarding } from './components/Onboarding';
import { ScoreRing } from './components/ScoreRing';
import { SettingsSheet } from './components/SettingsSheet';
import { highestTile, levelsReached } from './game/logic';
import type { Settings } from './game/settings';
import { clearGame } from './game/storage';
import { useGame } from './hooks/useGame';
import { useKeyboard } from './hooks/useInput';
import { useSettings } from './hooks/useSettings';

const fmt = (n: number) => n.toLocaleString('en-US');
const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

let speakTimer: ReturnType<typeof setTimeout> | undefined;
function speak(text: string) {
  if (!speechSupported || !text) return;
  // Wait a beat so a burst of fast moves is spoken once (the latest), not as a stuttering pile-up.
  clearTimeout(speakTimer);
  speakTimer = setTimeout(() => {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.15;
      window.speechSynthesis.speak(u);
    } catch {
      /* speech blocked: the live region still works */
    }
  }, 150);
}

function Game({ settings, announce, onOpenSettings }: { settings: Settings; announce: (m: string, spoken?: string) => void; onOpenSettings: () => void }) {
  const { game, best, play, undo, newGame, carryOn, undosLeft } = useGame(settings.size, announce);
  useKeyboard(play);

  const overlay = game.over ? (
    <div className="overlay" role="alertdialog" aria-label="Game over">
      <h2>No moves left</h2><p>Final score {fmt(game.score)} · Best {fmt(best)}</p>
      <button type="button" className="btn primary" onClick={newGame} autoFocus>Try again</button>
    </div>
  ) : game.won && !game.keepPlaying ? (
    <div className="overlay" role="alertdialog" aria-label="You win">
      <h2>You made it</h2><p>Score {fmt(game.score)} · {game.moves} moves</p>
      <div className="row"><button type="button" className="btn primary" onClick={carryOn} autoFocus>Keep going</button><button type="button" className="btn ghost" onClick={newGame}>New game</button></div>
    </div>
  ) : null;

  return (
    <>
      <header className="header">
        <h1 className="wordmark">2048</h1>
        <div className="row">
          <button type="button" className="btn ghost" onClick={undo} disabled={undosLeft === 0}>Undo{undosLeft ? ` · ${undosLeft}` : ''}</button>
          <button type="button" className="btn ghost" onClick={onOpenSettings}>Settings</button>
        </div>
      </header>
      <main className="main">
        <section className="panel" aria-label="Scores">
          <div><p className="label">Score</p><p className="hero-score">{fmt(game.score)}</p></div>
          <div className="stats">
            <ScoreRing lit={levelsReached(game)} best={highestTile(game)} />
            <div className="boxes">
              <div className="box"><p className="label">Best</p><p>{fmt(best)}</p></div>
              <div className="box"><p className="label">Moves</p><p>{game.moves}</p></div>
            </div>
          </div>
          <button type="button" className="btn primary wide" onClick={newGame}>New game</button>
          {/* Only describe controls the device actually has (see .hint-* rules in styles.css). */}
          <p className="hint">
            <span className="hint-keys">Arrow keys, WASD or drag the board</span>
            <span className="hint-touch">Swipe the board to move</span>
          </p>
        </section>
        <Board state={game} tileSet={settings.tileSet} patterns={settings.patterns} onMove={play} overlay={overlay} />
      </main>
    </>
  );
}

export default function App() {
  const [settings, update] = useSettings();
  const [showSettings, setShowSettings] = useState(false);
  const [pendingSize, setPendingSize] = useState<Settings['size'] | null>(null);
  const [message, setMessage] = useState('');
  const flip = useRef(false);

  // Screen readers always get the live region. Spoken output is opt-in.
  const announce = useCallback((long: string, spoken?: string) => {
    flip.current = !flip.current;
    setMessage(long + (flip.current ? '' : '\u00a0')); // lets identical messages re-announce
    if (settings.speak && spoken) speak(spoken);
  }, [settings.speak]);

  const updateSettings = (patch: Partial<Settings>) => {
    update(patch);
    if (patch.speak === true) speak('Speech on'); // runs inside the click, so browsers allow it
    if (patch.speak === false) { clearTimeout(speakTimer); window.speechSynthesis?.cancel(); }
  };

  const onDone = (size: Settings['size']) => {
    setShowSettings(false);
    if (size !== settings.size) setPendingSize(size); // ask before throwing the game away
  };

  const confirmResize = () => {
    if (pendingSize === null) return;
    clearGame(); // nothing from the old grid is kept
    update({ size: pendingSize }); // <Game key={size}> remounts and starts fresh
    setPendingSize(null);
  };

  return (
    <div className="app" data-set={settings.tileSet} data-reduce-motion={settings.reduceMotion}>
      <Game key={settings.size} settings={settings} announce={announce} onOpenSettings={() => setShowSettings(true)} />
      <SettingsSheet open={showSettings} onClose={() => setShowSettings(false)} onDone={onDone} settings={settings} update={updateSettings} speechSupported={speechSupported} />
      <ConfirmResize from={settings.size} to={pendingSize} onCancel={() => setPendingSize(null)} onConfirm={confirmResize} />
      <Onboarding open={!settings.seenOnboarding} onClose={() => update({ seenOnboarding: true })} />
      <div className="sr-only" role="status" aria-live="polite">{message}</div>
    </div>
  );
}
