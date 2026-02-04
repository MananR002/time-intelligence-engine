/**
 * Recommendation Generator
 * Consumer-facing layer: derives recommendations strictly from insights (not raw metrics).
 * All thresholds configurable via config object with sensible defaults.
 */

const DEFAULT_CONFIG = {
  thresholds: {
    // From metrics/insights layers
    deepWorkHigh: 70,
    deepWorkMedium: 40,
    productivityHigh: 75,
    productivityMedium: 50,
    burnoutHighWorkHours: 50,
    burnoutHighAvgDaily: 8,
    burnoutMediumAvgDaily: 6,
    energyAlignmentHigh: 80
  }
};

/**
 * Generates recommendations derived strictly from insights assessments.
 * Uses config.thresholds only for any conditional logic (defaults provided).
 * @param {Object} insights - Insights from insightGenerator.
 * @param {Object} config - Optional config with thresholds.
 * @returns {Array} Array of recommendation objects (deterministic, explainable).
 */
function generateRecommendations(insights, config = {}) {
  const thresholds = { ...DEFAULT_CONFIG.thresholds, ...(config.thresholds || {}) };
  const recs = [];

  if (!insights || typeof insights !== 'object') {
    return [{ category: 'general', message: 'No insights available for recommendations.', reason: 'Missing insights input' }];
  }

  // Derive from focus insights
  const focusDeep = insights.focus?.deepWork;
  if (focusDeep && focusDeep.assessment === 'low') {
    recs.push({
      category: 'focus',
      message: 'Prioritize longer focused sessions to build deep work capacity.',
      reason: `Derived from focus.deepWork assessment='${focusDeep.assessment}' (metric=${focusDeep.metric}, below threshold=${thresholds.deepWorkMedium}%)`,
      suggestedThreshold: `Aim for deepWorkPercentage >= ${thresholds.deepWorkMedium}`
    });
  } else if (focusDeep && focusDeep.assessment === 'medium') {
    recs.push({
      category: 'focus',
      message: 'Incorporate more deep work blocks to improve focus quality.',
      reason: `Derived from focus.deepWork assessment='${focusDeep.assessment}' (metric=${focusDeep.metric}, between thresholds=${thresholds.deepWorkMedium}-${thresholds.deepWorkHigh}%)`
    });
  }

  // Derive from productivity insights
  const prodOverall = insights.productivity?.overall;
  if (prodOverall && prodOverall.assessment === 'low') {
    recs.push({
      category: 'productivity',
      message: 'Align more activities to peak energy hours and ensure recovery balance.',
      reason: `Derived from productivity.overall assessment='${prodOverall.assessment}' (score below threshold=${thresholds.productivityMedium})`,
      suggestedThreshold: `Target productivity score >= ${thresholds.productivityHigh}`
    });
  }

  // Derive from burnout insights
  const burnRisk = insights.burnout?.risk;
  if (burnRisk && burnRisk.assessment === 'high') {
    recs.push({
      category: 'burnout',
      message: 'Reduce daily work load and increase recovery periods to mitigate risk.',
      reason: `Derived from burnout.risk assessment='${burnRisk.assessment}' (triggered by thresholds: totalWork >${thresholds.burnoutHighWorkHours}h or avgDaily >${thresholds.burnoutHighAvgDaily}h)`,
      suggestedThreshold: `Keep avg daily work <= ${thresholds.burnoutMediumAvgDaily}h`
    });
  } else if (burnRisk && burnRisk.assessment === 'medium') {
    recs.push({
      category: 'burnout',
      message: 'Monitor work hours closely and schedule regular breaks.',
      reason: `Derived from burnout.risk assessment='${burnRisk.assessment}' (near high threshold=${thresholds.burnoutHighAvgDaily}h avg daily)`
    });
  }

  // Default general if none
  if (recs.length === 0) {
    recs.push({
      category: 'general',
      message: 'Maintain current balance; all indicators are positive.',
      reason: 'Derived from all insights showing high/medium assessments (no low triggers met)'
    });
  }

  return recs;
}

module.exports = {
  generateRecommendations,
  DEFAULT_CONFIG
};
