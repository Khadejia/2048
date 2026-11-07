import { Dialog } from './Dialog';

interface Props {
  from: number;
  to: number | null;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Shown after "Done" when the grid size changed: switching size always discards the current game. */
export function ConfirmResize({ from, to, onCancel, onConfirm }: Props) {
  const next = to ?? from;
  return (
    <Dialog open={to !== null} onClose={onCancel} label="Start a new game?">
      <svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#ffc98a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3L2 21h20z" /><path d="M12 10v5M12 18h.01" />
      </svg>
      <h2>Start a new game?</h2>
      <p className="lead">Switching from {from}×{from} to {next}×{next} ends your current game. Your best score for each grid size is kept.</p>
      <button type="button" className="btn primary wide" onClick={onConfirm}>Start {next}×{next} game</button>
      <button type="button" className="btn ghost wide" onClick={onCancel} data-autofocus>Keep playing {from}×{from}</button>
    </Dialog>
  );
}
