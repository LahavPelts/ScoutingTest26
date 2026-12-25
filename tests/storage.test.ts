// Author: Lahav Pelts
import { describe, expect, it } from 'vitest';
import { createEntry } from '../services/entry';
import { deleteEntry, describeImport, getEntries, importEntries, saveEntry } from '../services/storageService';
import { ScoutEntry } from '../types';

const match = (id: string, teamNumber = '2230'): ScoutEntry => ({ ...createEntry(), id, teamNumber, matchNumber: '1' });
const ids = () => getEntries().map((entry) => entry.id);

describe('importing', () => {
  it('adds to what is already here', () => {
    saveEntry(match('mine'));
    expect(importEntries(JSON.stringify([match('a'), match('b')]))).toEqual({ added: 2, alreadyHere: 0, unreadable: 0 });
    expect(ids()).toEqual(['mine', 'a', 'b']);
  });

  it('skips matches it already has, so the same file can be imported twice', () => {
    const file = JSON.stringify([match('a'), match('b')]);
    importEntries(file);
    expect(importEntries(file)).toEqual({ added: 0, alreadyHere: 2, unreadable: 0 });
    expect(ids()).toEqual(['a', 'b']);
  });

  it('skips broken rows and keeps the rest', () => {
    const result = importEntries(JSON.stringify([match('a'), { teamNumber: '1' }, null]));
    expect(result).toEqual({ added: 1, alreadyHere: 0, unreadable: 2 });
    expect(describeImport(result)).toBe("Added 1 match, 2 couldn't be read");
  });

  it.each(['not json', '{}', '"text"', ''])('refuses %j and changes nothing', (content) => {
    saveEntry(match('mine'));
    expect(() => importEntries(content)).toThrow(/not a scouting file/);
    expect(ids()).toEqual(['mine']);
  });
});

describe('saving', () => {
  it('keeps a copy when the saved data is damaged', () => {
    localStorage.setItem('ga2230_scouting_data', '[{"id":"lost"');
    saveEntry(match('new'));
    expect(ids()).toEqual(['new']);
    const copies = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)!).filter((key) => key.includes('damaged'));
    expect(copies).toHaveLength(1);
    expect(localStorage.getItem(copies[0])).toContain('lost');
  });

  it('deletes one match', () => {
    ['a', 'b', 'c'].forEach((id) => saveEntry(match(id)));
    deleteEntry('b');
    expect(ids()).toEqual(['a', 'c']);
  });
});
