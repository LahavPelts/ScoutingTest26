// Author: Lahav Pelts
// Creating, changing and checking one scouting entry. Pure functions, no React and no storage.
import { Alliance, AutoData, CageType, MatchScore, MatchType, ScoutEntry, StartPosition, TeleopData } from '../types';

const emptyScore = (): MatchScore => ({
  l4: 0, l3: 0, l2: 0, l1: 0, coralMissed: 0, processor: 0, net: 0, algaeMissed: 0,
});

/** A new, empty form. Always a fresh object, so two matches can never share data. */
export const createEntry = (): ScoutEntry => ({
  id: '',
  matchType: MatchType.QUALIFICATION,
  matchNumber: '',
  teamNumber: '',
  alliance: Alliance.RED,
  startPosition: null,
  timestamp: 0,
  auto: { ...emptyScore(), passedLine: false },
  teleop: { ...emptyScore(), playedDefence: false },
  endgame: { defenceLevel: 0, drivingLevel: 0, scouterLevel: 0, cage: CageType.NONE, disabled: false, comments: '' },
});

/** Read a field by its path in the game config, for example "auto.l4". */
export const getByPath = (entry: ScoutEntry, path: string): any =>
  path.split('.').reduce((value: any, key) => value?.[key], entry);

/** Return a copy with one field changed. The original, and everything inside it, stays the same. */
export const setByPath = <T extends object>(target: T, path: string, value: unknown): T => {
  const [key, ...rest] = path.split('.');
  return {
    ...target,
    [key]: rest.length ? setByPath((target as any)[key] ?? {}, rest.join('.'), value) : value,
  };
};

/** crypto.randomUUID only exists on https and localhost, and phones may open the app over plain http. */
export const newId = (): string =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`;

/** What is still missing before a form can be saved, in words for the scout. Empty when it's ready. */
export const missingInfo = (entry: ScoutEntry): string => {
  if (!entry.teamNumber && !entry.matchNumber) return 'Enter the match and team numbers';
  if (!entry.teamNumber) return 'Enter the team number';
  if (!entry.matchNumber) return 'Enter the match number';
  return '';
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const count = (value: unknown): number => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

const digits = (value: unknown): string => (/^\d+$/.test(String(value ?? '').trim()) ? String(value).trim() : '');

const oneOf = <T extends string>(options: Record<string, T>, value: unknown, fallback: T): T =>
  Object.values(options).find((option) => option === value) ?? fallback;

const score = (raw: Record<string, unknown>): MatchScore => {
  const clean = emptyScore();
  for (const key of Object.keys(clean) as (keyof MatchScore)[]) clean[key] = count(raw[key]);
  return clean;
};

/**
 * Turn something read from storage or a file into a complete entry, or null if it isn't one.
 * The dashboard can then trust every field, whatever version of the app wrote it.
 */
export const normalizeEntry = (raw: unknown): ScoutEntry | null => {
  if (!isObject(raw) || !isObject(raw.auto) || !isObject(raw.teleop)) return null;
  const teamNumber = digits(raw.teamNumber);
  if (!teamNumber || Number(teamNumber) === 0) return null;
  const endgame = isObject(raw.endgame) ? raw.endgame : {};
  const auto: AutoData = { ...score(raw.auto), passedLine: raw.auto.passedLine === true };
  const teleop: TeleopData = { ...score(raw.teleop), playedDefence: raw.teleop.playedDefence === true };
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : newId(),
    matchType: oneOf(MatchType, String(raw.matchType).toLowerCase(), MatchType.QUALIFICATION),
    matchNumber: digits(raw.matchNumber),
    teamNumber,
    alliance: oneOf(Alliance, raw.alliance, Alliance.RED),
    startPosition: oneOf(StartPosition, raw.startPosition, null as never) as StartPosition | null,
    timestamp: count(raw.timestamp),
    auto,
    teleop,
    endgame: {
      defenceLevel: Math.min(5, count(endgame.defenceLevel)),
      drivingLevel: Math.min(5, count(endgame.drivingLevel)),
      scouterLevel: Math.min(5, count(endgame.scouterLevel)),
      cage: oneOf(CageType, endgame.cage, CageType.NONE),
      disabled: endgame.disabled === true,
      comments: typeof endgame.comments === 'string' ? endgame.comments : '',
    },
  };
};
