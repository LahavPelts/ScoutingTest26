// Author: Lahav Pelts
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GAME_CONFIG } from '../config/gameConfig';
import { createEntry, getByPath, missingInfo, newId, normalizeEntry, setByPath } from '../services/entry';
import { CageType, MatchType, StartPosition } from '../types';

afterEach(() => vi.unstubAllGlobals());

describe('the form', () => {
  it('starts the next match empty', () => {
    // The real sequence: fill in a match, save it, start a new form
    let form = createEntry();
    form = setByPath(form, 'auto.l4', 3);
    form = setByPath(form, 'endgame.comments', 'fast robot');
    expect(form.auto.l4).toBe(3);
    const next = createEntry();
    expect(next.auto.l4).toBe(0);
    expect(next.endgame.comments).toBe('');
  });

  it('changes one field without touching the previous version', () => {
    const before = createEntry();
    const after = setByPath(before, 'teleop.net', 2);
    expect(before.teleop.net).toBe(0);
    expect(after.teleop.net).toBe(2);
    expect(after.auto).toBe(before.auto);
  });

  it('asks for the numbers it needs', () => {
    const form = createEntry();
    expect(missingInfo(form)).toMatch(/match and team/);
    expect(missingInfo({ ...form, matchNumber: '4' })).toMatch(/team/);
    expect(missingInfo({ ...form, matchNumber: '4', teamNumber: '2230' })).toBe('');
  });

  it('gives every match an id, also over plain http where randomUUID is missing', () => {
    vi.stubGlobal('crypto', {});
    const ids = new Set(Array.from({ length: 1000 }, newId));
    expect(ids.size).toBe(1000);
  });
});

describe('the game config', () => {
  it('only uses fields that exist in an entry', () => {
    const entry = createEntry();
    const missing = GAME_CONFIG.filter((field) => getByPath(entry, field.path) === undefined);
    expect(missing.map((field) => field.path)).toEqual([]);
  });

  it('has a choice for the starting value of every list', () => {
    const entry = createEntry();
    for (const field of GAME_CONFIG.filter((f) => f.type === 'select')) {
      expect(field.options!.map((option) => option.value)).toContain(getByPath(entry, field.path));
    }
  });

  it('has no duplicate ids', () => {
    const ids = GAME_CONFIG.map((field) => field.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('reading old or foreign data', () => {
  it('keeps a complete entry exactly as it is', () => {
    const entry = {
      ...createEntry(), id: 'a', matchNumber: '7', teamNumber: '1690', timestamp: 5, matchType: MatchType.ALLIANCE,
      startPosition: StartPosition.MID,
    };
    entry.endgame = { ...entry.endgame, cage: CageType.DEEP, defenceLevel: 4, comments: 'ok' };
    expect(normalizeEntry(JSON.parse(JSON.stringify(entry)))).toEqual(entry);
  });

  it('repairs entries from the old form, which saved numbers', () => {
    const entry = normalizeEntry({ id: 'x', matchNumber: 3, teamNumber: 2230, auto: { l4: 2 }, teleop: {}, matchType: 'Q' });
    expect(entry).toMatchObject({ matchNumber: '3', teamNumber: '2230', matchType: 'q' });
    expect(entry!.auto).toMatchObject({ l4: 2, l1: 0, passedLine: false });
  });

  it.each([null, 5, 'text', [], {}, { teamNumber: '2230' }, { teamNumber: 'abc', auto: {}, teleop: {} }, { teamNumber: 0, auto: {}, teleop: {} }])(
    'refuses %j', (raw) => expect(normalizeEntry(raw)).toBeNull());

  it('turns nonsense numbers into 0', () => {
    const entry = normalizeEntry({ teamNumber: '1', auto: { l4: -3, l3: 'x', l2: null, l1: 2.9 }, teleop: {} })!;
    expect([entry.auto.l4, entry.auto.l3, entry.auto.l2, entry.auto.l1]).toEqual([0, 0, 0, 2]);
  });
});
