import { Dialog } from './Dialog';

const mini = (v: number) => <div className={`tile static lv-${Math.log2(v)}`}><span className="num">{v}</span></div>;

export function Onboarding({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} label="How to play">
      <h2>How to play</h2>
      <div className="card step"><p className="label">Step 1 of 3</p><p>Move tiles with the arrow keys or WASD. On a phone, swipe the board.</p><div className="row">{mini(2)}{mini(4)}{mini(8)}</div></div>
      <div className="card step"><p className="label">Step 2 of 3</p><p>Matching tiles merge into one.</p><div className="row">{mini(2)}<b>+</b>{mini(2)}<b>=</b>{mini(4)}</div></div>
      <div className="card step"><p className="label">Step 3 of 3</p><p>Each new tile level lights up the ring.</p><div className="row">{mini(64)}{mini(128)}{mini(256)}</div></div>
      <button type="button" className="btn primary wide" onClick={onClose} data-autofocus>Start playing</button>
    </Dialog>
  );
}
