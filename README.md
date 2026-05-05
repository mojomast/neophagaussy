# Neophagaussy

Neophagaussy is a TypeScript library for conservative, pressure-free family taste ladders. It helps households organize repeated, low-stakes food familiarity practice around one target food at a time: safety screening, look/smell/touch/taste rungs, accepted-neighbor food chaining, exposure scheduling, caregiver scripts, and clinician-ready reports.

## Safety disclaimer

This library is educational household support only. It is **not** medical, nutrition, feeding therapy, allergy, or eating-disorder advice. Red flags such as allergy or anaphylaxis risk, choking risk, weight/growth concerns, dehydration, ARFID/eating-disorder concerns, severe distress, trauma history, medical diets, tube feeding, oral-motor concerns, vomiting/gagging escalation, or swallowing issues should route away to a qualified clinician and suppress household exposure recommendations.

Neophagaussy does not diagnose, prescribe diets, count calories, track body size, replace a pediatrician/dietitian/OT/SLP/feeding therapist, or encourage coercion. Safe foods should not be withheld.

## Install

```bash
npm install neophagaussy
```

For local development in this repository:

```bash
npm install
```

## Usage examples

```ts
import {
  buildFoodTrustCard,
  generateExposureSchedule,
  recommendNextRung,
  screenSafety,
  suggestNeighborBridges,
  type EaterProfile,
  type TargetFood
} from 'neophagaussy';

const profile: EaterProfile = {
  id: 'child-1',
  ageBand: 'school_age',
  safeFoods: ['plain pasta', 'yogurt', 'sweet potato']
};

const carrot: TargetFood = {
  id: 'target-carrot',
  profileId: profile.id,
  foodName: 'carrot',
  preparation: 'steamed coins',
  sensoryProperties: {
    color: 'orange',
    texture: 'soft',
    shape: 'coin',
    temperature: 'warm',
    flavor: 'sweet',
    preparation: 'steamed'
  }
};

const safety = screenSafety(profile);
if (safety.isHouseholdAppropriate) {
  const recommendation = recommendNextRung(profile, carrot, []);
  console.log(recommendation.script);
  // "carrot is here for learning. You do not have to eat it..."
}
```

Route-away example:

```ts
const unsafeProfile: EaterProfile = {
  id: 'child-2',
  ageBand: 'preschool',
  safeFoods: ['rice'],
  routeAwayFlags: ['swallowing_issue']
};

const rec = recommendNextRung(unsafeProfile, carrot, []);
console.log(rec.allowed); // false
console.log(rec.action); // "route_away"
console.log(rec.script); // asks for clinician guidance instead of exposure practice
```

Food-chain bridge example:

```ts
const bridges = suggestNeighborBridges(carrot, [
  {
    targetId: carrot.id,
    foodName: 'orange sweet potato coins',
    sensoryProperties: {
      color: 'orange',
      texture: 'soft',
      shape: 'coin',
      temperature: 'warm',
      flavor: 'sweet',
      preparation: 'roasted'
    },
    sharedProperties: ['color', 'texture', 'shape', 'temperature', 'flavor'],
    acceptedContext: 'dinner',
    confidence: 'high'
  }
]);

console.log(bridges[0].changedProperty); // "preparation"
```

Schedule and report example:

```ts
const schedule = generateExposureSchedule('2026-05-01', 12, 2, 'dinner');

const card = buildFoodTrustCard(profile, carrot, [], [
  {
    targetId: carrot.id,
    rungRank: 2,
    date: '2026-05-01',
    responseBand: 'looked',
    distressBand: 'mild',
    refusalRespected: true,
    predictablePresentation: true,
    notes: 'Looked at carrot on learning plate.'
  }
]);

console.log(schedule.length); // 12
console.log(card.exportSummary); // clinician-ready food trust card note
```

## API surface

### Domain models

- `EaterProfile`
- `TargetFood`
- `NeighborFood`
- `ExposureRung`
- `ExposureEvent`
- `FoodChainStep`
- `FoodTrustCard`
- `SafetyScreenResult`
- `LadderRecommendation`

### Constants

- `SAFETY_DISCLAIMER` — safety boundary text for UI/report use.
- `EXPOSURE_LADDER` — deterministic rungs from tolerate nearby to small serving.

### Safety gates

- `screenSafety(profile, extraFlags?)` — returns route-away flags, reasons, and guidance. Any route-away flag makes household exposure planning inappropriate.

### Ladder logic

- `getRung(rank)` — returns a rung or throws on an unknown rank.
- `suggestStartingRung(profile, events?)` — proposes a conservative starting/current rung or suppresses if unsafe.
- `isCalmValidExposure(event)` — true only when refusal is respected, presentation is predictable, distress is not high/severe, no gagging/vomiting occurred, and no pressure flags are present.
- `countCalmExposures(events)` — counts valid calm repeated exposures, including non-taste rungs.
- `pressureConcerns(events)` — collects pressure/bribe/punishment/hiding/labeling concerns.
- `recommendNextRung(profile, target, events?)` — returns start/repeat/step-up/step-back/pause/route-away guidance.
- `weeklyReview(profile, target, events)` — summarizes recent progress and flags when to seek professional help.

### Food-chain / neighbor suggestions

- `suggestNeighborBridges(target, neighbors, max?)` — ranks accepted neighbor foods and proposes bridge steps that change one sensory property at a time.

### Scripts and reports

- `generateExposureSchedule(startDate, exposures?, everyNDays?, context?)` — creates a predictable repeated-exposure calendar.
- `generateCaregiverScript(kind, foodName, rung?)` — produces autonomy-supportive, pressure-free language.
- `buildFoodTrustCard(profile, target, neighbors, events)` — returns current rung, exposure counts, small wins, pressure concerns, next step, and export summary.
- `exportClinicianReport(profile, target, neighbors, events)` — creates a plain-text clinician/feeding-therapist note.
- `assertNotComparator(featureDescription)` — small boundary helper to reject calorie/body-size/dental/food-safety/diagnosis feature creep.

## Test commands

```bash
npm run check
npm test
npm run build
```

The verification sequence for this build is:

```bash
npm install
npm run check
npm test
npm run build
```
