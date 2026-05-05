import { describe, expect, it } from 'vitest';
import {
  EXPOSURE_LADDER,
  SAFETY_DISCLAIMER,
  assertNotComparator,
  buildFoodTrustCard,
  countCalmExposures,
  exportClinicianReport,
  generateCaregiverScript,
  generateExposureSchedule,
  getRung,
  isCalmValidExposure,
  recommendNextRung,
  screenSafety,
  suggestNeighborBridges,
  suggestStartingRung,
  weeklyReview,
  type EaterProfile,
  type ExposureEvent,
  type NeighborFood,
  type TargetFood
} from '../src/index.js';

const profile: EaterProfile = {
  id: 'kid-1',
  ageBand: 'school_age',
  safeFoods: ['plain pasta', 'apple slices', 'yogurt']
};

const target: TargetFood = {
  id: 't1',
  profileId: 'kid-1',
  foodName: 'carrot',
  preparation: 'steamed coins',
  sensoryProperties: { color: 'orange', texture: 'soft', shape: 'coin', temperature: 'warm', flavor: 'sweet', preparation: 'steamed' }
};

function event(overrides: Partial<ExposureEvent> = {}): ExposureEvent {
  return {
    targetId: 't1',
    rungRank: 2,
    date: '2026-05-01',
    responseBand: 'looked',
    distressBand: 'mild',
    refusalRespected: true,
    predictablePresentation: true,
    ...overrides
  };
}

describe('safety screening', () => {
  it('allows household planning when no route-away flags are present', () => {
    const result = screenSafety(profile);
    expect(result.isHouseholdAppropriate).toBe(true);
    expect(result.routeAwayFlags).toEqual([]);
    expect(result.guidance).toContain('educational household support');
  });

  it('routes away and suppresses recommendations for allergies', () => {
    const unsafe = { ...profile, allergies: ['peanut'] };
    const result = screenSafety(unsafe);
    expect(result.isHouseholdAppropriate).toBe(false);
    expect(result.routeAwayFlags).toContain('allergy_or_anaphylaxis_risk');
    const rec = recommendNextRung(unsafe, target, []);
    expect(rec.allowed).toBe(false);
    expect(rec.action).toBe('route_away');
  });

  it('routes away for choking, growth, ARFID, trauma, medical diet, and swallowing flags', () => {
    const result = screenSafety(profile, [
      'choking_risk',
      'weight_or_growth_concern',
      'arfid_or_eating_disorder_concern',
      'trauma_history',
      'medical_diet',
      'swallowing_issue'
    ]);
    expect(result.isHouseholdAppropriate).toBe(false);
    expect(result.reasons.join(' ')).toContain('Swallowing');
    expect(result.reasons.join(' ')).toContain('ARFID');
  });

  it('treats infant starting solids as outside the library scope', () => {
    const result = screenSafety({ ...profile, ageBand: 'infant' });
    expect(result.routeAwayFlags).toContain('infant_starting_solids');
  });
});

describe('exposure ladder and scheduling', () => {
  it('defines a look-smell-touch-taste-eat ladder in increasing ranks', () => {
    expect(EXPOSURE_LADDER.map((r) => r.name)).toEqual([
      'tolerate nearby',
      'separate plate',
      'look',
      'describe',
      'smell',
      'touch with utensil',
      'touch with finger',
      'kiss or lick',
      'tiny taste',
      'mixed micro-bite',
      'normal bite',
      'small serving'
    ]);
    expect(getRung(8).name).toBe('tiny taste');
  });

  it('starts at the lowest rung for a safe profile with no history', () => {
    expect(suggestStartingRung(profile, [])?.name).toBe('tolerate nearby');
    const rec = recommendNextRung(profile, target, []);
    expect(rec.action).toBe('start');
    expect(rec.nextRung?.rank).toBe(0);
  });

  it('counts non-taste rungs as valid calm exposures when refusal is respected', () => {
    const events = [event({ responseBand: 'tolerated_nearby', rungRank: 0 }), event({ responseBand: 'smelled', rungRank: 4 })];
    expect(countCalmExposures(events)).toBe(2);
    expect(isCalmValidExposure(events[0])).toBe(true);
  });

  it('does not count pressured, hidden, high-distress, or gagging events as calm exposures', () => {
    const events = [
      event({ pressureFlags: ['bribe'] }),
      event({ predictablePresentation: false }),
      event({ distressBand: 'high' }),
      event({ responseBand: 'gagged_or_vomited', distressBand: 'moderate' })
    ];
    expect(countCalmExposures(events)).toBe(0);
  });

  it('steps up after repeated calm approach at the same rung', () => {
    const events = [
      event({ date: '2026-05-01', rungRank: 4, responseBand: 'smelled', distressBand: 'none' }),
      event({ date: '2026-05-03', rungRank: 4, responseBand: 'smelled', distressBand: 'mild' })
    ];
    const rec = recommendNextRung(profile, target, events);
    expect(rec.action).toBe('step_up');
    expect(rec.nextRung?.rank).toBe(5);
  });

  it('repeats a rung when exposure evidence is limited', () => {
    const rec = recommendNextRung(profile, target, [event({ rungRank: 5, responseBand: 'touched_utensil' })]);
    expect(rec.action).toBe('repeat');
    expect(rec.nextRung?.rank).toBe(5);
  });

  it('steps back after high distress and pauses after severe distress or vomiting', () => {
    const high = recommendNextRung(profile, target, [event({ rungRank: 6, distressBand: 'high', responseBand: 'touched_finger' })]);
    expect(high.action).toBe('step_back');
    expect(high.nextRung?.rank).toBe(5);
    const severe = recommendNextRung(profile, target, [event({ rungRank: 6, distressBand: 'severe' })]);
    expect(severe.action).toBe('pause');
    const vomit = recommendNextRung(profile, target, [event({ rungRank: 6, responseBand: 'gagged_or_vomited' })]);
    expect(vomit.action).toBe('pause');
  });

  it('generates a repeated exposure calendar without requiring eating', () => {
    const schedule = generateExposureSchedule('2026-05-01', 12, 2, 'dinner');
    expect(schedule).toHaveLength(12);
    expect(schedule[0].date).toBe('2026-05-01');
    expect(schedule[11].date).toBe('2026-05-23');
    expect(schedule[0].note).toContain('refusal may be respected');
  });
});

describe('neighbor bridges and food chaining', () => {
  const neighbors: NeighborFood[] = [
    {
      targetId: 't1',
      foodName: 'orange sweet potato coins',
      sensoryProperties: { color: 'orange', texture: 'soft', shape: 'coin', temperature: 'warm', flavor: 'sweet', preparation: 'roasted' },
      sharedProperties: ['color', 'texture', 'shape', 'temperature', 'flavor'],
      acceptedContext: 'dinner',
      confidence: 'high'
    },
    {
      targetId: 't1',
      foodName: 'raw apple slices',
      sensoryProperties: { color: 'pale', texture: 'crisp', shape: 'slice', temperature: 'cold', flavor: 'sweet', preparation: 'raw' },
      sharedProperties: ['flavor'],
      confidence: 'medium'
    }
  ];

  it('suggests closest accepted neighbors first', () => {
    const bridges = suggestNeighborBridges(target, neighbors, 2);
    expect(bridges[0].fromFood).toBe('orange sweet potato coins');
    expect(bridges[0].toFood).toBe('carrot');
  });

  it('changes only one property at a time in a bridge step', () => {
    const [bridge] = suggestNeighborBridges(target, neighbors, 1);
    expect(bridge.changedProperty).toBe('preparation');
    expect(bridge.rationale).toContain('changing only preparation');
  });
});

describe('scripts, reports, and boundaries', () => {
  it('generates pressure-free caregiver scripts', () => {
    expect(generateCaregiverScript('offer', 'broccoli', getRung(1))).toContain('You do not have to eat it');
    expect(generateCaregiverScript('repair', 'broccoli')).toContain('I pushed too much');
    expect(generateCaregiverScript('route_away', 'broccoli')).toContain('ask a clinician');
  });

  it('builds a food trust card with small wins, neighbors, pressure concerns, and next step', () => {
    const card = buildFoodTrustCard(
      profile,
      target,
      [{ targetId: 't1', foodName: 'sweet potato', sharedProperties: ['color'], confidence: 'high' }],
      [event({ date: '2026-05-01', rungRank: 2, responseBand: 'looked' }), event({ date: '2026-05-03', pressureFlags: ['labeling'] })]
    );
    expect(card.targetFoodName).toBe('carrot');
    expect(card.smallWins[0]).toContain('looked');
    expect(card.acceptedNeighbors).toEqual(['sweet potato']);
    expect(card.pressureConcerns).toEqual(['labeling']);
    expect(card.exportSummary).toContain('clinician note');
  });

  it('exports clinician report including route flags, rungs tried, distress, and pressure checks', () => {
    const report = exportClinicianReport(
      { ...profile, routeAwayFlags: ['swallowing_issue'] },
      target,
      [{ targetId: 't1', foodName: 'pasta', sharedProperties: ['context'], confidence: 'medium' }],
      [event({ date: '2026-05-01', rungRank: 3, responseBand: 'described', pressureFlags: ['pressure'] })]
    );
    expect(report).toContain(SAFETY_DISCLAIMER);
    expect(report).toContain('swallowing_issue');
    expect(report).toContain('rung 3 (describe)');
    expect(report).toContain('pressure=pressure');
  });

  it('weekly review can seek professional help after severe distress or route-away flags', () => {
    expect(weeklyReview({ ...profile, routeAwayFlags: ['caregiver_child_conflict'] }, target, []).action).toBe('seek_professional_help');
    expect(weeklyReview(profile, target, [event({ distressBand: 'severe' })]).action).toBe('seek_professional_help');
  });

  it('rejects comparator feature creep into calories, dental, food safety, or diagnosis', () => {
    expect(assertNotComparator('pressure-free carrot look smell touch ladder')).toBe(true);
    expect(assertNotComparator('calorie weight loss tracker')).toBe(false);
    expect(assertNotComparator('dental enamel remineralization planner')).toBe(false);
    expect(assertNotComparator('diagnose ARFID treatment')).toBe(false);
  });
});
