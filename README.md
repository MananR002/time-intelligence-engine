# Time Intelligence Engine

A pure logic Node.js library for analyzing personal time logs and generating insights on focus, productivity, and burnout risks. Deterministic outputs only.

## Features
- **Parsing & Validation**: Strict checks on dates, times, durations; filters invalids.
- **Metrics**: Deep/shallow work %, recovery gaps (daily windows), burnout risk, energy alignment.
- **Insights**: Structured (focus/productivity/burnout) with metric, threshold, explanation each.
- **Recommendations**: Consumer layer derived strictly from insights (configurable thresholds).
- Pure JS, no deps, testable.

## Installation
```bash
npm install time-intelligence-engine
```

## Usage
```javascript
const { analyzeTimeLogs, DEFAULT_CONFIG } = require('time-intelligence-engine');

// Sample input (see Input Format below)
const timeEntries = [
  {
    date: '2023-10-01',
    startTime: '09:00',
    endTime: '12:00',
    category: 'work',
    subCategory: 'deep',
    description: 'Coding session'
  },
  {
    date: '2023-10-01',
    startTime: '16:00',
    endTime: '17:00',
    category: 'leisure'
  }
];

// Optional config (overrides thresholds across layers; uses defaults otherwise)
const config = {
  thresholds: {
    deepWorkHigh: 80,          // % for 'high' focus
    deepWorkMinHours: 3,       // min hours for deep work (metrics)
    burnoutHighAvgDailyHours: 7 // etc.
  }
};

const analysis = analyzeTimeLogs(timeEntries, config);
console.dir(analysis, { depth: null });
```

## Input Format
Raw entries are objects with:
```js
{
  date: 'YYYY-MM-DD',      // required, valid ISO date
  startTime: 'HH:mm',      // required, 00:00-23:59
  endTime: 'HH:mm',        // required, > startTime
  category: 'work' | 'rest' | 'sleep' | 'leisure' | 'exercise' | ..., // required, lowercased
  subCategory: 'deep' | 'shallow' | null, // optional
  description: string,     // optional
  // extras preserved
}
```
- Invalid entries are **filtered out** (no crash; see errors below).
- Multiple days supported; durations auto-calculated.

## Expected Output Structure
```js
{
  metrics: {
    totalHours: number,
    totalWorkHours: number,
    deepWorkHours: number,
    deepWorkPercentage: number,     // e.g. 75
    recoveryHours: number,
    recoveryGaps: { averageDailyRecoveryHours: number, numRecoveryPeriods: number },
    dailyAverages: { workHours: number, recoveryHours: number },
    burnoutRisk: 'low' | 'medium' | 'high',
    energyAlignmentScore: number,   // % peak hours
    periodDays: number
  },
  insights: {
    focus: {
      summary: string,
      deepWork: { metric: string, threshold: string, explanation: string, assessment: 'high'|'medium'|'low' }
    },
    productivity: { /* similar */ },
    burnout: { /* similar */ }
  },
  recommendations: [                // Derived ONLY from insights
    {
      category: 'focus' | 'productivity' | 'burnout' | 'general',
      message: string,              // actionable
      reason: string,               // explains derivation + thresholds used
      suggestedThreshold?: string
    }
  ],
  summary: string                   // e.g. "Analyzed 5 time entries."
}
```
See tests for full examples.

## Validations & Errors to Handle
- **Date**: Must be valid YYYY-MM-DD; invalids filtered.
- **Times**: HH:mm format, start < end, 0-23h; invalids filtered.
- **Required**: date, startTime, endTime, category.
- **Duration**: Auto-computed; negative/zero skipped.
- No thrown errors by design (graceful partial results); check `parsedEntries.length` vs input if needed.
- Config: Invalid thresholds ignored (fallback to defaults).

## Configurable Thresholds
Single `config.thresholds` object (see DEFAULT_CONFIG export):
- deepWorkHigh / deepWorkMedium / deepWorkMinHours
- productivityHigh / productivityMedium
- burnoutHighTotalHours / burnoutHighAvgDailyHours / burnoutMediumAvgDailyHours
- etc.
Pass to `analyzeTimeLogs(entries, { thresholds: { ... } })`.

## Development
- Run tests: `npm test`
- Structure:
  - `src/parsers/` - Time entry parsing/validation
  - `src/metrics/` - Calculations (configurable)
  - `src/insights/` - Deterministic insights
  - `src/recommendations/` - Consumer recs layer
  - `tests/` - Unit tests per layer
- All pure functions, isolated logic.

## Example Analysis Run
With sample data above (defaults): high deep work, low burnout, etc. Recommendations auto-derived.
```bash
node -e "
  const { analyzeTimeLogs } = require('./src/index');
  console.dir(analyzeTimeLogs([...]), {depth: 2});
"
```
