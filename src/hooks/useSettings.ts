import { useEffect, useState } from 'react';
import { loadRaw, saveRaw } from '../game/storage';
import { defaultSettings, type Settings } from '../game/settings';

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => {
    const merged = { ...defaultSettings(), ...(loadRaw<Partial<Settings>>('settings') ?? {}) };
    // Older saves may name a tile set that no longer exists.
    return ['classic', 'travel', 'foods', 'animals'].includes(merged.tileSet) ? merged : { ...merged, tileSet: 'classic' as const };
  });
  useEffect(() => saveRaw('settings', settings), [settings]);
  const update = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }));
  return [settings, update] as const;
}
