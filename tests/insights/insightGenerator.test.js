const { generateInsights } = require('../../src/insights/insightGenerator');

describe('Insight Generator', () => {
  test('should generate structured insights with metric/threshold/explanation for each category', () => {
    // Sample metrics matching metricCalculator output
    const metrics = {
      deepWorkPercentage: 80,
      totalWorkHours: 35,
      dailyAverages: { workHours: 7 },
      burnoutRisk: 'medium',
      energyAlignmentScore: 90,
      recoveryHours: 10,
      periodDays: 5
    };
    const entries = [{}, {}]; // 2 entries
    const insights = generateInsights(metrics, entries);

    expect(insights).toBeDefined();

    // Focus section
    expect(insights.focus).toBeDefined();
    expect(insights.focus.summary).toContain('Focus:');
    expect(insights.focus.deepWork).toBeDefined();
    expect(insights.focus.deepWork.metric).toBe('deepWorkPercentage');
    expect(insights.focus.deepWork.threshold).toContain('>=70% for strong focus');
    expect(insights.focus.deepWork.explanation).toContain('Deep work is 80%');
    expect(insights.focus.deepWork.explanation).toContain('strong concentration');
    expect(insights.focus.deepWork.assessment).toBe('high');

    // Productivity section
    expect(insights.productivity).toBeDefined();
    expect(insights.productivity.summary).toContain('Productivity:');
    expect(insights.productivity.overall).toBeDefined();
    expect(insights.productivity.overall.metric).toContain('composite');
    expect(insights.productivity.overall.threshold).toContain('score >=75 for high productivity');
    expect(insights.productivity.overall.explanation).toContain('Productivity score is');
    expect(insights.productivity.overall.explanation).toContain('based on'); // concise version

    // Burnout section
    expect(insights.burnout).toBeDefined();
    expect(insights.burnout.summary).toContain('Burnout:');
    expect(insights.burnout.risk).toBeDefined();
    expect(insights.burnout.risk.metric).toBe('burnoutRisk (from avg daily work >8h or total >50h)');
    // Threshold string now dynamic from config (uses productivityHigh as placeholder)
    expect(insights.burnout.risk.threshold).toContain('high if avgWorkPerDay >');
    expect(insights.burnout.risk.explanation).toContain('Burnout risk is medium');
    expect(insights.burnout.risk.assessment).toBe('medium');
  });

  test('should handle missing/invalid metrics gracefully', () => {
    const insights = generateInsights(null, []);
    expect(insights.focus.deepWork.assessment).toBe('low');
    expect(insights.burnout.risk.assessment).toBe('low');
  });
});
