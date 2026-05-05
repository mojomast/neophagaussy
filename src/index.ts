export type AgeBand = 'infant' | 'toddler' | 'preschool' | 'school_age' | 'teen' | 'adult';
export type Confidence = 'low' | 'medium' | 'high';
export type DistressBand = 'none' | 'mild' | 'moderate' | 'high' | 'severe';
export type ResponseBand =
  | 'refused_calmly'
  | 'tolerated_nearby'
  | 'looked'
  | 'described'
  | 'smelled'
  | 'touched_utensil'
  | 'touched_finger'
  | 'kissed_or_licked'
  | 'tiny_taste'
  | 'bite'
  | 'serving'
  | 'gagged_or_vomited';
export type PressureFlag = 'pressure' | 'bribe' | 'punishment' | 'surprise_hiding' | 'labeling' | 'safe_food_withheld';
export type RouteAwayFlag =
  | 'allergy_or_anaphylaxis_risk'
  | 'choking_risk'
  | 'swallowing_issue'
  | 'weight_or_growth_concern'
  | 'dehydration_or_nutrition_concern'
  | 'arfid_or_eating_disorder_concern'
  | 'severe_distress_or_panic'
  | 'trauma_history'
  | 'medical_diet'
  | 'infant_starting_solids'
  | 'tube_feeding'
  | 'oral_motor_concern'
  | 'vomiting_or_gagging_escalation'
  | 'caregiver_child_conflict'
  | 'clinician_plan_supersedes';

export interface SensoryProperties {
  color?: string;
  texture?: string;
  temperature?: string;
  flavor?: string;
  shape?: string;
  brand?: string;
  preparation?: string;
  dip?: string;
  context?: string;
  crunchLevel?: 'soft' | 'mixed' | 'crisp' | 'crunchy';
  [key: string]: string | undefined;
}

export interface EaterProfile {
  id: string;
  ageBand: AgeBand;
  safeFoods: string[];
  allergies?: string[];
  medicalConstraints?: string[];
  sensoryNotes?: string[];
  routeAwayFlags?: RouteAwayFlag[];
  caregiverGoals?: string[];
  pressureLanguagePreferences?: string[];
}

export interface TargetFood {
  id: string;
  profileId: string;
  foodName: string;
  preparation?: string;
  sensoryProperties?: SensoryProperties;
  targetReason?: string;
  activeStatus?: 'active' | 'paused' | 'retired';
}

export interface NeighborFood {
  targetId: string;
  foodName: string;
  sensoryProperties?: SensoryProperties;
  sharedProperties: string[];
  acceptedContext?: string;
  confidence: Confidence;
}

export interface ExposureRung {
  rank: number;
  name: string;
  allowedActions: string[];
  contraindications?: string[];
}

export interface ExposureEvent {
  targetId: string;
  rungRank: number;
  date: string;
  context?: string;
  portionBand?: 'invisible_trace' | 'pea_size' | 'tiny_piece' | 'bite_size' | 'small_serving';
  pairing?: string;
  responseBand: ResponseBand;
  distressBand: DistressBand;
  refusalRespected: boolean;
  predictablePresentation?: boolean;
  pressureFlags?: PressureFlag[];
  notes?: string;
}

export interface FoodChainStep {
  targetId: string;
  changedProperty: string;
  fromFood: string;
  toFood: string;
  rationale: string;
  plannedRepetitions: number;
  outcome?: string;
}

export interface SafetyScreenResult {
  isHouseholdAppropriate: boolean;
  routeAwayFlags: RouteAwayFlag[];
  reasons: string[];
  guidance: string;
}

export interface LadderRecommendation {
  allowed: boolean;
  currentRung?: ExposureRung;
  nextRung?: ExposureRung;
  action: 'start' | 'repeat' | 'step_up' | 'step_back' | 'pause' | 'route_away';
  rationale: string;
  script: string;
}

export interface FoodTrustCard {
  targetId: string;
  targetFoodName: string;
  currentRung?: ExposureRung;
  exposureCount: number;
  calmExposureCount: number;
  smallWins: string[];
  acceptedNeighbors: string[];
  nextStep: string;
  routeAways: RouteAwayFlag[];
  pressureConcerns: PressureFlag[];
  exportSummary: string;
}

export const SAFETY_DISCLAIMER =
  'Neophaga is educational household support only, not medical, nutrition, feeding therapy, allergy, or eating-disorder advice. Red flags such as allergy, choking risk, weight/growth concerns, ARFID/eating-disorder concerns, severe distress, trauma, medical diets, or swallowing issues should route to a qualified clinician and suppress household exposure recommendations.';

export const EXPOSURE_LADDER: readonly ExposureRung[] = [
  { rank: 0, name: 'tolerate nearby', allowedActions: ['Food is visible on table away from eater; no request to eat.'] },
  { rank: 1, name: 'separate plate', allowedActions: ['Food sits on a separate learning plate.'] },
  { rank: 2, name: 'look', allowedActions: ['Notice color, shape, or size.'] },
  { rank: 3, name: 'describe', allowedActions: ['Use neutral sensory words or compare appearances.'] },
  { rank: 4, name: 'smell', allowedActions: ['Smell from a comfortable distance.'] },
  { rank: 5, name: 'touch with utensil', allowedActions: ['Move, poke, or serve with fork/spoon/tongs.'] },
  { rank: 6, name: 'touch with finger', allowedActions: ['Touch, tap, or hold briefly.'] },
  { rank: 7, name: 'kiss or lick', allowedActions: ['Optional kiss/lick, with permission to stop.'] },
  { rank: 8, name: 'tiny taste', allowedActions: ['Tiny taste or taste-and-spit if appropriate and safe.'] },
  { rank: 9, name: 'mixed micro-bite', allowedActions: ['Tiny amount with accepted dip or neighbor food.'] },
  { rank: 10, name: 'normal bite', allowedActions: ['One normal bite, no requirement to finish.'] },
  { rank: 11, name: 'small serving', allowedActions: ['Small serving alongside safe foods.'] }
] as const;

const ROUTE_AWAY_MESSAGES: Record<RouteAwayFlag, string> = {
  allergy_or_anaphylaxis_risk: 'Possible allergy/anaphylaxis risk needs medical guidance before exposure.',
  choking_risk: 'Choking risk needs a clinician or feeding specialist plan.',
  swallowing_issue: 'Swallowing difficulty should be assessed by a qualified clinician.',
  weight_or_growth_concern: 'Weight/growth concern is outside a household taste ladder.',
  dehydration_or_nutrition_concern: 'Dehydration or nutrition concern needs prompt professional support.',
  arfid_or_eating_disorder_concern: 'ARFID/eating-disorder concerns need specialist assessment.',
  severe_distress_or_panic: 'Severe distress/panic means pause and seek support.',
  trauma_history: 'Food or medical trauma history calls for trauma-informed professional support.',
  medical_diet: 'Medical diets require the supervising clinician/dietitian plan.',
  infant_starting_solids: 'Infants starting solids are outside this household exposure ladder.',
  tube_feeding: 'Tube feeding needs a clinical feeding plan.',
  oral_motor_concern: 'Oral-motor concerns need feeding-specialist guidance.',
  vomiting_or_gagging_escalation: 'Escalating gagging/vomiting needs route-away review.',
  caregiver_child_conflict: 'Intense mealtime conflict should be supported professionally.',
  clinician_plan_supersedes: 'An existing clinician plan supersedes Neophaga suggestions.'
};

const responseRank: Record<ResponseBand, number> = {
  refused_calmly: 0,
  tolerated_nearby: 0,
  looked: 2,
  described: 3,
  smelled: 4,
  touched_utensil: 5,
  touched_finger: 6,
  kissed_or_licked: 7,
  tiny_taste: 8,
  bite: 10,
  serving: 11,
  gagged_or_vomited: -1
};

export function screenSafety(profile: EaterProfile, extraFlags: RouteAwayFlag[] = []): SafetyScreenResult {
  const allergyFlags: RouteAwayFlag[] = profile.allergies && profile.allergies.length > 0 ? ['allergy_or_anaphylaxis_risk'] : [];
  const medicalDietFlag: RouteAwayFlag[] = profile.medicalConstraints && profile.medicalConstraints.length > 0 ? ['medical_diet'] : [];
  const infantFlag: RouteAwayFlag[] = profile.ageBand === 'infant' ? ['infant_starting_solids'] : [];
  const flags = unique([...(profile.routeAwayFlags ?? []), ...extraFlags, ...allergyFlags, ...medicalDietFlag, ...infantFlag]);
  return {
    isHouseholdAppropriate: flags.length === 0,
    routeAwayFlags: flags,
    reasons: flags.map((f) => ROUTE_AWAY_MESSAGES[f]),
    guidance: flags.length === 0
      ? `Household taste-ladder planning may be reasonable if exposures stay pressure-free. ${SAFETY_DISCLAIMER}`
      : `Suppress household exposure recommendations and consult an appropriate clinician. ${flags.map((f) => ROUTE_AWAY_MESSAGES[f]).join(' ')}`
  };
}

export function getRung(rank: number): ExposureRung {
  const rung = EXPOSURE_LADDER.find((r) => r.rank === rank);
  if (!rung) throw new RangeError(`Unknown exposure rung rank: ${rank}`);
  return rung;
}

export function suggestStartingRung(profile: EaterProfile, events: ExposureEvent[] = []): ExposureRung | undefined {
  if (!screenSafety(profile).isHouseholdAppropriate) return undefined;
  if (events.length === 0) return getRung(0);
  const latest = latestEvent(events);
  if (!latest || latest.distressBand === 'high' || latest.distressBand === 'severe' || latest.responseBand === 'gagged_or_vomited') {
    return getRung(0);
  }
  return getRung(Math.max(0, Math.min(latest.rungRank, 11)));
}

export function isCalmValidExposure(event: ExposureEvent): boolean {
  return event.refusalRespected === true
    && event.predictablePresentation !== false
    && event.distressBand !== 'high'
    && event.distressBand !== 'severe'
    && event.responseBand !== 'gagged_or_vomited'
    && (event.pressureFlags ?? []).length === 0;
}

export function countCalmExposures(events: ExposureEvent[]): number {
  return events.filter(isCalmValidExposure).length;
}

export function pressureConcerns(events: ExposureEvent[]): PressureFlag[] {
  return unique(events.flatMap((e) => e.pressureFlags ?? []));
}

export function recommendNextRung(profile: EaterProfile, target: TargetFood, events: ExposureEvent[] = []): LadderRecommendation {
  const screen = screenSafety(profile);
  if (!screen.isHouseholdAppropriate) {
    return { allowed: false, action: 'route_away', rationale: screen.guidance, script: generateCaregiverScript('route_away', target.foodName) };
  }
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
  const last = sorted.at(-1);
  if (!last) {
    const start = getRung(0);
    return { allowed: true, currentRung: start, nextRung: start, action: 'start', rationale: 'Begin below distress threshold with mere presence.', script: generateCaregiverScript('offer', target.foodName, start) };
  }
  if (last.responseBand === 'gagged_or_vomited' || last.distressBand === 'severe') {
    return { allowed: true, currentRung: getRung(last.rungRank), nextRung: getRung(Math.max(0, last.rungRank - 2)), action: 'pause', rationale: 'Gagging/vomiting or severe distress means pause exposures and review route-away flags.', script: generateCaregiverScript('pause', target.foodName) };
  }
  if (last.distressBand === 'high') {
    const next = getRung(Math.max(0, last.rungRank - 1));
    return { allowed: true, currentRung: getRung(last.rungRank), nextRung: next, action: 'step_back', rationale: 'High distress suggests the rung was too large; step back.', script: generateCaregiverScript('step_back', target.foodName, next) };
  }
  if ((last.pressureFlags ?? []).length > 0 || !last.refusalRespected || last.predictablePresentation === false) {
    return { allowed: true, currentRung: getRung(last.rungRank), nextRung: getRung(last.rungRank), action: 'repeat', rationale: 'Pressure, surprise hiding, or ignored refusal makes the exposure hard to interpret; repair language and repeat calmly.', script: generateCaregiverScript('repair', target.foodName, getRung(last.rungRank)) };
  }
  const recentSameRung = sorted.slice(-3).filter((e) => e.rungRank === last.rungRank && isCalmValidExposure(e));
  const approachAtOrAbove = recentSameRung.filter((e) => responseRank[e.responseBand] >= Math.min(e.rungRank, 8)).length;
  if (recentSameRung.length >= 2 && approachAtOrAbove >= 2 && last.distressBand !== 'moderate') {
    const next = getRung(Math.min(11, last.rungRank + 1));
    return { allowed: true, currentRung: getRung(last.rungRank), nextRung: next, action: last.rungRank === 11 ? 'repeat' : 'step_up', rationale: 'Repeated calm approach behaviors suggest trying the next smallest rung.', script: generateCaregiverScript('offer', target.foodName, next) };
  }
  return { allowed: true, currentRung: getRung(last.rungRank), nextRung: getRung(last.rungRank), action: 'repeat', rationale: 'Repeat the same rung to build familiarity; eating is not required for progress.', script: generateCaregiverScript('offer', target.foodName, getRung(last.rungRank)) };
}

export function suggestNeighborBridges(target: TargetFood, neighbors: NeighborFood[], max = 3): FoodChainStep[] {
  const ranked = [...neighbors]
    .map((n) => ({ n, score: sharedScore(target.sensoryProperties ?? {}, n.sensoryProperties ?? {}, n.sharedProperties) }))
    .sort((a, b) => b.score - a.score || confidenceScore(b.n.confidence) - confidenceScore(a.n.confidence));
  return ranked.slice(0, max).map(({ n }) => {
    const property = chooseSingleChangedProperty(target.sensoryProperties ?? {}, n.sensoryProperties ?? {}, n.sharedProperties);
    return {
      targetId: target.id,
      changedProperty: property,
      fromFood: n.foodName,
      toFood: target.foodName,
      plannedRepetitions: 3,
      rationale: `Bridge from accepted ${n.foodName} toward ${target.foodName} by changing only ${property} while keeping other properties familiar.`
    };
  });
}

export function generateExposureSchedule(startDate: string, exposures = 12, everyNDays = 2, context = 'meal or snack'): Array<{ date: string; context: string; note: string }> {
  if (exposures < 1) return [];
  const start = parseISODate(startDate);
  return Array.from({ length: exposures }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i * everyNDays);
    return { date: d.toISOString().slice(0, 10), context, note: 'Predictable, pressure-free exposure; refusal may be respected and still count.' };
  });
}

export function generateCaregiverScript(kind: 'offer' | 'repair' | 'step_back' | 'pause' | 'route_away', foodName: string, rung?: ExposureRung): string {
  switch (kind) {
    case 'route_away':
      return `We are not going to practice ${foodName} at home right now. We will ask a clinician what is safest.`;
    case 'repair':
      return `I pushed too much about ${foodName}. You do not have to eat it. Next time it can just be here while we stay calm.`;
    case 'step_back':
      return `${foodName} felt like too much. We can make it easier: ${rung?.name ?? 'a smaller step'}, and you still do not have to eat it.`;
    case 'pause':
      return `We are pausing ${foodName}. Your body signals matter, and safe foods will still be available.`;
    case 'offer':
    default:
      return `${foodName} is here for learning. You do not have to eat it; ${rung ? `today's step is ${rung.name}` : 'you can notice it or leave it'}.`;
  }
}

export function buildFoodTrustCard(profile: EaterProfile, target: TargetFood, neighbors: NeighborFood[], events: ExposureEvent[]): FoodTrustCard {
  const screen = screenSafety(profile);
  const recommendation = recommendNextRung(profile, target, events);
  const calm = countCalmExposures(events);
  const wins = events.filter((e) => isCalmValidExposure(e) && e.responseBand !== 'refused_calmly').map((e) => `${e.date}: ${humanResponse(e.responseBand)} at ${getRung(e.rungRank).name}`);
  const currentRank = events.length ? latestEvent(events)?.rungRank : recommendation.currentRung?.rank;
  return {
    targetId: target.id,
    targetFoodName: target.foodName,
    currentRung: typeof currentRank === 'number' ? getRung(currentRank) : undefined,
    exposureCount: events.length,
    calmExposureCount: calm,
    smallWins: wins,
    acceptedNeighbors: neighbors.map((n) => n.foodName),
    nextStep: screen.isHouseholdAppropriate ? recommendation.rationale : screen.guidance,
    routeAways: screen.routeAwayFlags,
    pressureConcerns: pressureConcerns(events),
    exportSummary: exportClinicianReport(profile, target, neighbors, events)
  };
}

export function weeklyReview(profile: EaterProfile, target: TargetFood, events: ExposureEvent[]): { action: LadderRecommendation['action'] | 'seek_professional_help'; summary: string } {
  const screen = screenSafety(profile);
  if (!screen.isHouseholdAppropriate) return { action: 'seek_professional_help', summary: screen.guidance };
  const recent = [...events].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  if (recent.some((e) => e.responseBand === 'gagged_or_vomited' || e.distressBand === 'severe')) {
    return { action: 'seek_professional_help', summary: 'Recent severe distress or gagging/vomiting: pause and seek professional support.' };
  }
  const rec = recommendNextRung(profile, target, events);
  return { action: rec.action, summary: `${rec.rationale} Calm exposure count: ${countCalmExposures(events)}.` };
}

export function exportClinicianReport(profile: EaterProfile, target: TargetFood, neighbors: NeighborFood[], events: ExposureEvent[]): string {
  const screen = screenSafety(profile);
  const lines = [
    'Neophaga food trust card / clinician note',
    SAFETY_DISCLAIMER,
    `Profile: ${profile.id}; age band: ${profile.ageBand}`,
    `Target: ${target.foodName}${target.preparation ? ` (${target.preparation})` : ''}`,
    `Route-away flags: ${screen.routeAwayFlags.length ? screen.routeAwayFlags.join(', ') : 'none reported'}`,
    `Accepted neighbors: ${neighbors.map((n) => `${n.foodName} [${n.sharedProperties.join('/')}]`).join('; ') || 'none'}`,
    `Events: ${events.length}; calm valid exposures: ${countCalmExposures(events)}`,
    'Exposure history:'
  ];
  for (const e of [...events].sort((a, b) => a.date.localeCompare(b.date))) {
    lines.push(`- ${e.date}: rung ${e.rungRank} (${getRung(e.rungRank).name}), response=${e.responseBand}, distress=${e.distressBand}, refusalRespected=${e.refusalRespected}, pressure=${(e.pressureFlags ?? []).join(',') || 'none'}${e.notes ? `, notes=${e.notes}` : ''}`);
  }
  return lines.join('\n');
}

export function assertNotComparator(featureDescription: string): boolean {
  const text = featureDescription.toLowerCase();
  const banned = ['calorie', 'weight loss', 'body size', 'dental enamel', 'remineralization', 'microbial', 'food safety haccp', 'ethylene', 'recipe marketplace', 'motivational interviewing treatment', 'diagnose arfid'];
  return !banned.some((term) => text.includes(term));
}

function humanResponse(response: ResponseBand): string {
  return response.replaceAll('_', ' ');
}

function latestEvent(events: ExposureEvent[]): ExposureEvent | undefined {
  return [...events].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
}

function unique<T>(values: T[]): T[] {
  return Array.from(new Set(values));
}

function confidenceScore(confidence: Confidence): number {
  return confidence === 'high' ? 3 : confidence === 'medium' ? 2 : 1;
}

function sharedScore(target: SensoryProperties, neighbor: SensoryProperties, declared: string[]): number {
  const keys = unique([...Object.keys(target), ...Object.keys(neighbor)]);
  return declared.length * 2 + keys.filter((k) => target[k] !== undefined && target[k] === neighbor[k]).length;
}

function chooseSingleChangedProperty(target: SensoryProperties, neighbor: SensoryProperties, shared: string[]): string {
  const preferred = ['preparation', 'texture', 'shape', 'temperature', 'flavor', 'color', 'brand', 'dip', 'context', 'crunchLevel'];
  for (const key of preferred) {
    if (!shared.includes(key) && target[key] !== undefined && neighbor[key] !== target[key]) return key;
  }
  return 'preparation';
}

function parseISODate(value: string): Date {
  const d = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`Invalid ISO date: ${value}`);
  return d;
}
