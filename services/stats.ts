// Author: Lahav Pelts
// Turns saved entries into the numbers on the dashboard. Pure functions, no React.
import { ISRAEL_TEAMS, POINTS } from '../constants';
import { MatchScore, ScoutEntry, TeamStats } from '../types';
import { TeamEpa } from './apiService';

const piecePoints = (score: MatchScore, points: typeof POINTS.TELEOP): number =>
  score.l4 * points.L4 + score.l3 * points.L3 + score.l2 * points.L2 + score.l1 * points.L1 +
  score.processor * points.PROCESSOR + score.net * points.NET;

export const autoPoints = (entry: ScoutEntry): number =>
  piecePoints(entry.auto, POINTS.AUTO) + (entry.auto.passedLine ? POINTS.AUTO.PASSED_LINE : 0);

export const teleopPoints = (entry: ScoutEntry): number => piecePoints(entry.teleop, POINTS.TELEOP);

const coral = (score: MatchScore): number => score.l4 + score.l3 + score.l2 + score.l1;
const algae = (score: MatchScore): number => score.processor + score.net;
const round = (n: number): number => parseFloat(n.toFixed(1));

const average = <T>(items: T[], value: (item: T) => number): number =>
  items.length ? items.reduce((sum, item) => sum + value(item), 0) / items.length : 0;

export const teamStats = (teamNumber: string, matches: ScoutEntry[], epa?: TeamEpa, mixInEpa = false): TeamStats => {
  // Both periods together, for example every L4 coral the robot scored in the match
  const both = (key: keyof MatchScore) => average(matches, (m) => m.auto[key] + m.teleop[key]);

  let auto = average(matches, autoPoints);
  let teleop = average(matches, teleopPoints);
  if (mixInEpa && epa) {
    auto = (auto * 2 + epa.auto) / 3;
    teleop = (teleop * 2 + epa.teleop) / 3;
  }

  const made = average(matches, (m) => coral(m.auto) + coral(m.teleop));
  const missed = both('coralMissed');
  const defence = average(matches.filter((m) => m.teleop.playedDefence), (m) => m.endgame.defenceLevel);
  const l4 = both('l4');

  return {
    teamNumber,
    matchesPlayed: matches.length,
    avgTotalPoints: round(auto + teleop),
    avgAutoPoints: round(auto),
    avgTeleopPoints: round(teleop),
    avgOverall: round(auto * 1.5 + teleop + l4 * 5 + defence * 2),
    avgCoral: round(made),
    avgCoralAccuracy: made + missed > 0 ? round((made / (made + missed)) * 100) : 0,
    avgAlgae: round(average(matches, (m) => algae(m.auto) + algae(m.teleop))),
    avgL4: round(l4),
    avgL3: round(both('l3')),
    avgL2: round(both('l2')),
    avgL1: round(both('l1')),
    avgProcessor: round(both('processor')),
    avgNet: round(both('net')),
    avgDefenceRating: round(defence),
    epaTotal: epa ? round(epa.total) : undefined,
    source: mixInEpa && epa ? 'Hybrid' : 'Local',
  };
};

/** Stats for every Israeli team, and for any other team that was scouted. */
export const allTeamStats = (entries: ScoutEntry[], epa: Record<string, TeamEpa> = {}, mixInEpa = false): TeamStats[] => {
  const matches = new Map<string, ScoutEntry[]>(ISRAEL_TEAMS.map((team) => [team, []]));
  for (const entry of entries) {
    if (!matches.has(entry.teamNumber)) matches.set(entry.teamNumber, []);
    matches.get(entry.teamNumber)!.push(entry);
  }
  return [...matches].map(([team, played]) => teamStats(team, played, epa[team], mixInEpa));
};
