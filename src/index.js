/**
 * Time Intelligence Engine
 * Main entry point for the library.
 */

const { parseTimeEntries } = require('./parsers/timeEntryParser');
const { calculateMetrics } = require('./metrics/metricCalculator');
const { generateInsights } = require('./insights/insightGenerator');
const { generateRecommendations } = require('./recommendations/recommendationGenerator');
const { exportToJson, exportToCsv } = require('./export/exportFormatter');

/**
 * Analyzes time log entries and returns insights + recommendations.
 * Consumer-facing main API. Accepts optional config for all thresholds (single object,
 * merged with sensible defaults from layers). Recommendations derived strictly from insights.
 * @param {Array} timeEntries - Array of time entry objects.
 * @param {Object} config - Optional {thresholds: {...}} to override defaults across layers.
 * @returns {Object} Analysis results including metrics, insights, recommendations.
 */
function analyzeTimeLogs(timeEntries, config = {}) {
  const parsedEntries = parseTimeEntries(timeEntries);
  // Pass config to metrics (for deep/burnout thresholds)
  const metrics = calculateMetrics(parsedEntries, config);
  // Pass config to insights (for focus/prod thresholds)
  const insights = generateInsights(metrics, parsedEntries, config);
  // Recommendation layer: derived strictly from insights + config
  const recommendations = generateRecommendations(insights, config);
  return {
    metrics,
    insights,
    recommendations,
    summary: `Analyzed ${parsedEntries.length} time entries.`
  };
}

module.exports = {
  analyzeTimeLogs,
  parseTimeEntries,
  calculateMetrics,
  generateInsights,
  generateRecommendations: require('./recommendations/recommendationGenerator').generateRecommendations,
  DEFAULT_CONFIG: require('./recommendations/recommendationGenerator').DEFAULT_CONFIG,
  exportToJson,
  exportToCsv
};
