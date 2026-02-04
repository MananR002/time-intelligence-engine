/**
 * Metric Calculator
 * Computes various metrics from parsed time entries.
 * Focuses on deep vs shallow work, recovery time, energy alignment, etc.
 * Thresholds configurable via config.thresholds (sensible defaults).
 *
 * Assumptions:
 * - Deep work: work category entries that are either subCategory='deep' OR duration >=2.5 hours (standard focus threshold).
 * - Recovery gaps: counted only from explicit recovery categories (rest/sleep/leisure/etc.); calculated within daily time windows (per unique date in entries); numRecoveryPeriods = count of such activities, averageDailyRecoveryHours = total recovery / days spanned.
 */

const DEFAULT_CONFIG = {
  thresholds: {
    deepWorkMinHours: 2.5,
    burnoutHighTotalHours: 50,
    burnoutHighAvgDailyHours: 8,
    burnoutMediumAvgDailyHours: 6
  }
};

function isValidEntry(entry) {
  return entry && typeof entry === 'object' &&
         entry.date && typeof entry.durationHours === 'number' &&
         entry.durationHours >= 0 && entry.category;
}

function isDeepWork(entry, deepThreshold = 2.5) {
  // Deep work assumption: work + (deep subcat OR >= deepThreshold hours)
  return entry.category === 'work' &&
         (entry.subCategory === 'deep' || entry.durationHours >= deepThreshold);
}

function isRecoveryActivity(entry) {
  const recoveryCats = ['rest', 'sleep', 'leisure', 'exercise', 'break', 'meal'];
  return recoveryCats.includes(entry.category);
}

function getHourFromTime(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return 12;
  const match = timeStr.match(/^(\d{1,2})/);
  return match ? parseInt(match[1], 10) : 12;
}

function isPeakEnergyHour(hour) {
  // Simple: 9-17 is peak for work alignment
  return hour >= 9 && hour <= 17;
}

/**
 * Calculates key productivity and focus metrics.
 * Validates entries; skips invalids. Groups by day for daily metrics/gaps.
 * Accepts optional config for thresholds (merged with defaults).
 * @param {Array} parsedEntries - Array of parsed time entries (from parser).
 * @param {Object} config - Optional config {thresholds: {...}}.
 * @returns {Object} Object containing calculated metrics.
 */
function calculateMetrics(parsedEntries, config = {}) {
  const thresholds = { ...DEFAULT_CONFIG.thresholds, ...(config.thresholds || {}) };

  if (!Array.isArray(parsedEntries) || parsedEntries.length === 0) {
    return {
      totalHours: 0,
      totalWorkHours: 0,
      deepWorkHours: 0,
      deepWorkPercentage: 0,
      recoveryHours: 0,
      recoveryGaps: { averageDailyRecoveryHours: 0, numRecoveryPeriods: 0 },
      dailyAverages: { workHours: 0, recoveryHours: 0 },
      burnoutRisk: 'low',
      energyAlignmentScore: 0,
      periodDays: 0
    };
  }

  const validEntries = parsedEntries.filter(isValidEntry);
  if (validEntries.length === 0) {
    return { totalHours: 0, totalWorkHours: 0, deepWorkHours: 0, deepWorkPercentage: 0, recoveryHours: 0, recoveryGaps: { averageDailyRecoveryHours: 0, numRecoveryPeriods: 0 }, dailyAverages: { workHours: 0, recoveryHours: 0 }, burnoutRisk: 'low', energyAlignmentScore: 0, periodDays: 0 };
  }

  // Aggregates
  let totalHours = 0;
  let totalWorkHours = 0;
  let deepWorkHours = 0;
  let recoveryHours = 0;
  let energyAlignedHours = 0;
  const dailyTotals = {}; // date -> {work, recovery, total, sessions}
  const dailyGaps = {}; // simplistic: count recovery periods per day

  validEntries.forEach(entry => {
    const dur = entry.durationHours;
    totalHours += dur;

    const isWork = entry.category === 'work';
    const isRecovery = isRecoveryActivity(entry);
    const hour = getHourFromTime(entry.startTime);

    if (isWork) {
      totalWorkHours += dur;
      if (isDeepWork(entry, thresholds.deepWorkMinHours)) deepWorkHours += dur;
      if (isPeakEnergyHour(hour)) energyAlignedHours += dur;
    } else if (isRecovery) {
      recoveryHours += dur;
    }

    // Group by day
    if (!dailyTotals[entry.date]) {
      dailyTotals[entry.date] = { work: 0, recovery: 0, total: 0, sessions: 0 };
      dailyGaps[entry.date] = 0;
    }
    dailyTotals[entry.date].total += dur;
    dailyTotals[entry.date].sessions += 1;
    if (isWork) dailyTotals[entry.date].work += dur;
    if (isRecovery) {
      dailyTotals[entry.date].recovery += dur;
      dailyGaps[entry.date] += 1; // count as recovery period/gap
    }
  });

  // Deep work %
  const deepWorkPercentage = totalWorkHours > 0 ? Math.round((deepWorkHours / totalWorkHours) * 100) : 0;

  // Recovery gaps: explicit per daily window (see module docs); avg hours + count of recovery activities
  const days = Object.keys(dailyTotals).length;
  const avgDailyRecovery = days > 0 ? parseFloat((recoveryHours / days).toFixed(2)) : 0;
  const totalRecoveryPeriods = Object.values(dailyGaps).reduce((sum, n) => sum + n, 0);
  const recoveryGaps = { averageDailyRecoveryHours: avgDailyRecovery, numRecoveryPeriods: totalRecoveryPeriods };

  // Daily averages
  let totalDailyWork = 0;
  let totalDailyRecovery = 0;
  Object.values(dailyTotals).forEach(day => {
    totalDailyWork += day.work;
    totalDailyRecovery += day.recovery;
  });
  const dailyAverages = {
    workHours: days > 0 ? parseFloat((totalDailyWork / days).toFixed(2)) : 0,
    recoveryHours: days > 0 ? parseFloat((totalDailyRecovery / days).toFixed(2)) : 0
  };

  // Burnout risk using configurable thresholds
  let burnoutRisk = 'low';
  const avgWorkPerDay = days > 0 ? totalWorkHours / days : 0;
  if (avgWorkPerDay > thresholds.burnoutHighAvgDailyHours || totalWorkHours > thresholds.burnoutHighTotalHours) {
    burnoutRisk = 'high';
  } else if (avgWorkPerDay > thresholds.burnoutMediumAvgDailyHours) {
    burnoutRisk = 'medium';
  }

  // Energy alignment score (% of work hours in peak times)
  const energyAlignmentScore = totalWorkHours > 0 ? Math.round((energyAlignedHours / totalWorkHours) * 100) : 0;

  return {
    totalHours: parseFloat(totalHours.toFixed(2)),
    totalWorkHours: parseFloat(totalWorkHours.toFixed(2)),
    deepWorkHours: parseFloat(deepWorkHours.toFixed(2)),
    deepWorkPercentage,
    recoveryHours: parseFloat(recoveryHours.toFixed(2)),
    recoveryGaps,
    dailyAverages,
    burnoutRisk,
    energyAlignmentScore,
    periodDays: days
  };
}

module.exports = {
  calculateMetrics,
  DEFAULT_CONFIG
};
