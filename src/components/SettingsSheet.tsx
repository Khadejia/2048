import { useEffect, useState } from 'react';
import type { Settings, TileSet } from '../game/settings';
import { Dialog } from './Dialog';

interface Props {
  open: boolean;
  onClose: () => void;
  /** Called by "Done" with the grid size picked in the sheet. The parent decides whether a restart is needed. */
  onDone: (size: Settings['size']) => void;
  settings: Settings;
  update: (p: Partial<Settings>) => void;
  speechSupported: boolean;
}

function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: T[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="seg">
      {options.map((o) => (
        <button key={String(o)} type="button" aria-pressed={o === value} onClick={() => onChange(o)}>
          {typeof o === 'string' ? o[0].toUpperCase() + o.slice(1) : o}
        </button>
      ))}
    </div>
  );
}

function Switch({ label, hint, on, disabled, onChange }: { label: string; hint?: string; on: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="switch-wrap">
      <div className="switch-row">
        <span>{label}</span>
        <button type="button" role="switch" aria-checked={on} aria-label={label} className="switch" disabled={disabled} onClick={() => onChange(!on)}><i /></button>
      </div>
      {hint && <p className="note">{hint}</p>}
    </div>
  );
}

export function SettingsSheet({ open, onClose, onDone, settings, update, speechSupported }: Props) {
  // The grid size is a draft until "Done": changing it restarts the game, so it must be confirmed.
  const [draft, setDraft] = useState<Settings['size']>(settings.size);
  useEffect(() => { if (open) setDraft(settings.size); }, [open, settings.size]);

  return (
    <Dialog open={open} onClose={onClose} label="Settings">
      <h2>Settings</h2>
      <p className="label">Grid size</p>
      <Segmented label="Grid size" value={draft} options={[3, 4, 5, 6] as Settings['size'][]} onChange={setDraft} />
      <p className={`note${draft !== settings.size ? ' warn' : ''}`}>
        {draft !== settings.size ? `Switching to ${draft}×${draft} will end your current game.` : 'Changing the grid size starts a new game.'}
      </p>
      <p className="label">Tile set</p>
      <Segmented<TileSet> label="Tile set" value={settings.tileSet} options={['classic', 'travel', 'foods', 'animals']} onChange={(tileSet) => update({ tileSet })} />
      <p className="label">Accessibility</p>
      <div className="card">
        <Switch label="Colorblind patterns" on={settings.patterns} onChange={(patterns) => update({ patterns })} />
        <Switch label="Reduce motion" on={settings.reduceMotion} onChange={(reduceMotion) => update({ reduceMotion })} />
        <Switch
          label="Speak moves aloud"
          hint={speechSupported ? 'Says a short cue: the direction, or the tile you just made. Screen readers read full moves automatically.' : "Your browser doesn't support speech. Screen readers still read moves automatically."}
          on={settings.speak && speechSupported}
          disabled={!speechSupported}
          onChange={(speak) => update({ speak })}
        />
      </div>
      <button type="button" className="btn primary wide" onClick={() => onDone(draft)}>Done</button>
    </Dialog>
  );
}
