// Author: Lahav Pelts
// Saved entries live in the browser's local storage, on this device only.
import { ScoutEntry } from '../types';
import { normalizeEntry } from './entry';

const STORAGE_KEY = 'ga2230_scouting_data';

const readRaw = (): unknown[] => {
  const text = localStorage.getItem(STORAGE_KEY);
  if (!text) return [];
  try {
    const data = JSON.parse(text);
    if (Array.isArray(data)) return data;
  } catch {
    // fall through
  }
  // Keep a copy: the next save would otherwise overwrite whatever can still be rescued from it.
  localStorage.setItem(`${STORAGE_KEY}_damaged_${Date.now()}`, text);
  localStorage.removeItem(STORAGE_KEY);
  return [];
};

export const getEntries = (): ScoutEntry[] =>
  readRaw().map(normalizeEntry).filter((entry): entry is ScoutEntry => entry !== null);

/** Throws if the browser refuses to save (storage full or blocked), so the form can keep the data. */
export const saveEntry = (entry: ScoutEntry): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...readRaw(), entry]));
};

export const overwriteEntries = (entries: ScoutEntry[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
};

export const deleteEntry = (id: string): void => {
  overwriteEntries(getEntries().filter((entry) => entry.id !== id));
};

export const clearEntries = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

export interface ImportResult {
  added: number;
  alreadyHere: number;
  unreadable: number;
}

/**
 * Add the entries of an exported file to the ones on this device. Nothing already here is replaced,
 * so files from several scouts can be imported one after another, or twice by mistake.
 */
export const importEntries = (content: string): ImportResult => {
  let data: unknown;
  try {
    data = JSON.parse(content);
  } catch {
    data = null;
  }
  if (!Array.isArray(data)) throw new Error('This is not a scouting file. Choose a .json file exported from this app.');

  const entries = getEntries();
  const ids = new Set(entries.map((entry) => entry.id));
  const result: ImportResult = { added: 0, alreadyHere: 0, unreadable: 0 };
  for (const raw of data) {
    const entry = normalizeEntry(raw);
    if (!entry) result.unreadable += 1;
    else if (ids.has(entry.id)) result.alreadyHere += 1;
    else {
      ids.add(entry.id);
      entries.push(entry);
      result.added += 1;
    }
  }
  overwriteEntries(entries);
  return result;
};

export const describeImport = ({ added, alreadyHere, unreadable }: ImportResult): string =>
  [
    `Added ${added} ${added === 1 ? 'match' : 'matches'}`,
    alreadyHere && `${alreadyHere} already here`,
    unreadable && `${unreadable} couldn't be read`,
  ].filter(Boolean).join(', ');

/** Save all entries as a file, to send to whoever runs the dashboard. */
export const exportEntries = (): void => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(getEntries(), null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `scouting-${new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-')}.json`;
  link.click();
  URL.revokeObjectURL(url);
};
