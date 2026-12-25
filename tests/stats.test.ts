// Author: Lahav Pelts
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchEPAData, parseTeamEpa } from '../services/apiService';
import { createEntry } from '../services/entry';
import { allTeamStats, autoPoints, teamStats, teleopPoints } from '../services/stats';
import { ScoutEntry } from '../types';

const match = (auto: Partial<ScoutEntry['auto']>, teleop: Partial<ScoutEntry['teleop']> = {}, defenceLevel = 0): ScoutEntry => {
  const entry = createEntry();
  return {
    ...entry, teamNumber: '2230',
    auto: { ...entry.auto, ...auto }, teleop: { ...entry.teleop, ...teleop }, endgame: { ...entry.endgame, defenceLevel },
  };
};

afterEach(() => vi.unstubAllGlobals());

describe('points', () => {
  it('counts one of everything', () => {
    const one = { l4: 1, l3: 1, l2: 1, l1: 1, processor: 1, net: 1 };
    expect(autoPoints(match({ ...one, passedLine: true }))).toBe(7 + 6 + 4 + 3 + 6 + 4 + 3);
    expect(teleopPoints(match({}, one))).toBe(5 + 4 + 3 + 2 + 6 + 4);
  });

  it('gives nothing for misses', () => {
    expect(autoPoints(match({ coralMissed: 5, algaeMissed: 5 }))).toBe(0);
  });
});

describe('team stats', () => {
  it('averages over the matches played', () => {
    const stats = teamStats('2230', [match({ l4: 2, passedLine: true }), match({}, { l1: 4, coralMissed: 2 })]);
    expect(stats).toMatchObject({
      matchesPlayed: 2, avgAutoPoints: 8.5, avgTeleopPoints: 4, avgTotalPoints: 12.5,
      avgL4: 1, avgL1: 2, avgCoral: 3, avgCoralAccuracy: 75, avgOverall: 21.8,
    });
  });

  it('rates defense only over the matches where the robot played it', () => {
    const matches = [match({}, { playedDefence: true }, 4), match({}, {}, 0), match({}, {}, 5)];
    expect(teamStats('2230', matches).avgDefenceRating).toBe(4);
  });

  it('gives zeros, not NaN, to a team with no matches', () => {
    const stats = teamStats('2230', []);
    expect(Object.values(stats).filter((value) => Number.isNaN(value))).toEqual([]);
    expect(stats.avgOverall).toBe(0);
  });

  it('includes scouted teams that are not on the Israeli list', () => {
    const stats = allTeamStats([{ ...match({ l4: 1 }), teamNumber: '254' }]);
    expect(stats.find((team) => team.teamNumber === '254')?.matchesPlayed).toBe(1);
  });

  it('mixes in EPA only when asked, one third EPA and two thirds our data', () => {
    const matches = [match({ l1: 2 }, { l1: 3 })];
    const epa = { total: 40, auto: 12, teleop: 21 };
    expect(teamStats('2230', matches, epa).avgAutoPoints).toBe(6);
    expect(teamStats('2230', matches, epa, true)).toMatchObject({ avgAutoPoints: 8, avgTeleopPoints: 11, epaTotal: 40, source: 'Hybrid' });
  });
});

describe('Statbotics', () => {
  it('reads the nested v3 format and the older flat one', () => {
    const wanted = { total: 50, auto: 15, teleop: 30 };
    expect(parseTeamEpa({ epa: { breakdown: { total_points: 50, auto_points: 15, teleop_points: 30 } } })).toEqual(wanted);
    expect(parseTeamEpa({ epa: { total_points: { mean: 50, sd: 2 }, breakdown: { auto_points: { mean: 15 }, teleop_points: { mean: 30 } } } })).toEqual(wanted);
    expect(parseTeamEpa({ epa_total: 50, epa_auto: 15, epa_teleop: 30 })).toEqual(wanted);
  });

  it.each([null, {}, { epa: null }, { epa: { breakdown: { total_points: 'x' } } }])('ignores %j', (row) => {
    expect(parseTeamEpa(row)).toBeNull();
  });

  it('asks for more pages until one is not full', async () => {
    const row = (team: number) => ({ team, epa_total: 1, epa_auto: 1, epa_teleop: 1 });
    const pages = [Array.from({ length: 1000 }, (_, i) => row(i + 1)), [row(2230)]];
    const fetch = vi.fn(async () => ({ ok: true, json: async () => pages.shift() }));
    vi.stubGlobal('fetch', fetch);
    expect(Object.keys(await fetchEPAData())).toHaveLength(1001);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('says so when the format is not what we expect', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => [{ team: 1 }] }));
    await expect(fetchEPAData()).rejects.toThrow(/no ratings/);
  });
});
