/**
 * Insight Generator
 * Produces meaningful, deterministic insights based on metrics and entries.
 * Pure logic, no randomness. Every insight includes metric, threshold, explanation.
 * Thresholds configurable via config.thresholds (sensible defaults).
 */

const DEFAULT_CONFIG = {
  thresholds: {
    deepWorkHigh: 70,
    deepWorkMedium: 40,
    productivityHigh: 75,
    productivityMedium: 50
    // Note: burnout thresholds handled in metrics layer
  }
};

/**
 * Determines assessment level based on value and thresholds.
 * @private
 */
function getLevel(value, highThresh, medThresh) {
  if (value >= highThresh) return 'high';
  if (value >= medThresh) return 'medium';
  return 'low';
}

/**
 * Generates insights about focus, productivity, and burnout risks.
 * Structured as focus/productivity/burnout sections; each sub-insight has
 * metric used, threshold applied, and human-readable explanation.
 * Deterministic thresholds only (no ML/random).
 * Accepts optional config for thresholds.
 * @param {Object} metrics - Calculated metrics (from metricCalculator).
 * @param {Array} entries - Parsed time entries (for context if needed).
 * @param {Object} config - Optional config {thresholds: {...}}.
 * @returns {Object} Insights object with focus, productivity, burnout sections.
 */
function generateInsights(metrics, entries, config = {}) {
  const thresholds = { ...DEFAULT_CONFIG.thresholds, ...(config.thresholds || {}) };
  if (!metrics || typeof metrics !== 'object') {
    metrics = { deepWorkPercentage: 0, totalWorkHours: 0, dailyAverages: {}, burnoutRisk: 'low', energyAlignmentScore: 0, recoveryHours: 0 };
  }
  const entriesCount = Array.isArray(entries) ? entries.length : 0;

  // Focus insights (deep work focus)
  const deepPct = metrics.deepWorkPercentage || 0;
  const focusDeep = {
    metric: 'deepWorkPercentage',
    threshold: `>=${thresholds.deepWorkHigh}% for strong focus`,
    explanation: `Deep work is ${deepPct}% of total work hours (threshold >=${thresholds.deepWorkHigh}% for strong). This shows ${deepPct >= thresholds.deepWorkHigh ? 'strong' : deepPct >= thresholds.deepWorkMedium ? 'moderate' : 'limited'} concentration ability.`,
    assessment: getLevel(deepPct, thresholds.deepWorkHigh, thresholds.deepWorkMedium)
  };
  const focusSummary = `Focus: ${focusDeep.assessment} deep work engagement based on ${focusDeep.metric}.`;

  // Productivity insights (combined score from work, energy, recovery)
  const workHours = metrics.totalWorkHours || 0;
  const energyScore = metrics.energyAlignmentScore || 0;
  const prodScore = Math.min(100, Math.round((workHours > 0 ? (energyScore * 0.6 + (metrics.dailyAverages.workHours || 0) * 10) : 0) + (metrics.recoveryHours || 0) * 5));
  const energyDesc = energyScore >= 80 ? 'strong' : energyScore >= 60 ? 'moderate' : 'weak';
  const prodInsight = {
    metric: 'composite (energyAlignmentScore + daily work avg + recovery)',
    threshold: `score >=${thresholds.productivityHigh} for high productivity`,
    explanation: `Productivity score is ${prodScore}/100 based on ${energyDesc} energy alignment, consistent work hours, and sufficient recovery (threshold >=${thresholds.productivityHigh} for high).`,
    assessment: getLevel(prodScore, thresholds.productivityHigh, thresholds.productivityMedium)
  };
  const prodSummary = `Productivity: ${prodInsight.assessment} level (${prodScore} score).`;

  // Burnout insights (use precomputed risk + hours; thresholds from metrics)
  const burnRisk = metrics.burnoutRisk || 'low';
  const burnInsight = {
    metric: 'burnoutRisk (from avg daily work >8h or total >50h)',
    threshold: `high if avgWorkPerDay >8 or totalWork >50`,
    explanation: `Burnout risk is ${burnRisk} based on work hours and recovery balance (high if avg daily >8h or total >50h; current totalWorkHours=${workHours}).`,
    assessment: burnRisk
  };
  const burnSummary = `Burnout: ${burnRisk} risk level.`;

  return {
    focus: {
      summary: focusSummary,
      deepWork: focusDeep
    },
    productivity: {
      summary: prodSummary,
      overall: prodInsight
    },
    burnout: {
      summary: burnSummary,
      risk: burnInsight
    }
    // No recommendations included (per scope)
  };
}

module.exports = {
  generateInsights,
  DEFAULT_CONFIG
};
