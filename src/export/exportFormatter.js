/**
 * Export Formatter
 * Transforms analysis output (from analyzeTimeLogs) to JSON/CSV.
 * Separate layer: no core logic, only existing object transformation.
 */

function exportToJson(analysis, options = {}) {
  const { pretty = false } = options;
  if (!analysis || typeof analysis !== 'object') {
    return '{}';
  }
  return pretty ? JSON.stringify(analysis, null, 2) : JSON.stringify(analysis);
}

function flattenForCsv(obj, prefix = '', flattenArrayAsJson = true) {
  const flat = {};
  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}_${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(flat, flattenForCsv(value, newKey, flattenArrayAsJson));
    } else if (Array.isArray(value)) {
      flat[newKey] = flattenArrayAsJson ? JSON.stringify(value) : value.join('|');
    } else {
      flat[newKey] = value;
    }
  }
  return flat;
}

/**
 * Exports analysis to CSV string (flattens metrics/insights, recs as JSON cells).
 * Headers from keys, one row for the analysis.
 */
function exportToCsv(analysis, options = {}) {
  const { delimiter = ',', includeHeaders = true, flattenArrayAsJson = true } = options;
  if (!analysis || typeof analysis !== 'object' || Object.keys(analysis).length === 0) {
    const fallback = includeHeaders ? 'metrics_totalHours,summary\n0,No analysis' : '0,No analysis';
    return fallback.replace(/,/g, delimiter);
  }
  const flat = flattenForCsv(analysis, '', flattenArrayAsJson);
  const headers = Object.keys(flat);
  const escapeCsv = (val) => {
    if (val == null) return '';
    const str = String(val);
    // Safe escape: quote if contains delimiter, quote, or newline; double inner quotes
    if (str.includes(delimiter) || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const values = headers.map(h => escapeCsv(flat[h]));
  const headerRow = includeHeaders ? headers.join(delimiter) : '';
  const dataRow = values.join(delimiter);
  return includeHeaders ? [headerRow, dataRow].join('\n') : dataRow;
}

module.exports = {
  exportToJson,
  exportToCsv
};
