/**
 * Time Entry Parser
 * Handles parsing and validation of raw time log entries.
 */

function isValidDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return false;
  const date = new Date(dateStr);
  return date instanceof Date && !isNaN(date.getTime()) && dateStr.match(/^\d{4}-\d{2}-\d{2}$/);
}

function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return -1;
  const match = timeStr.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return -1;
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return -1;
  return hours * 60 + minutes;
}

function calculateDuration(startMinutes, endMinutes) {
  if (startMinutes >= endMinutes) return 0;
  return (endMinutes - startMinutes) / 60;
}

/**
 * Parses raw time entries into standardized format.
 * Validates: date format, time formats, startTime < endTime, required fields.
 * Filters out invalid entries (does not throw to allow partial data).
 * @param {Array} rawEntries - Array of raw time entry objects (e.g. {date, startTime, endTime, category, ...}).
 * @returns {Array} Parsed and validated time entries with added duration (hours).
 */
function parseTimeEntries(rawEntries) {
  if (!Array.isArray(rawEntries)) {
    return [];
  }

  return rawEntries
    .map((entry, index) => {
      // Required fields check
      if (!entry || typeof entry !== 'object' ||
          !entry.date || !entry.startTime || !entry.endTime || !entry.category) {
        return null;
      }

      // Validate date
      if (!isValidDate(entry.date)) {
        return null;
      }

      // Parse and validate times
      const startMin = parseTimeToMinutes(entry.startTime);
      const endMin = parseTimeToMinutes(entry.endTime);
      if (startMin === -1 || endMin === -1 || startMin >= endMin) {
        return null;
      }

      // Calculate duration
      const durationHours = calculateDuration(startMin, endMin);

      // Standardize output (spread first to preserve extras, then override keys)
      return {
        ...entry,
        id: entry.id || `entry-${index}`,
        date: entry.date,
        startTime: entry.startTime,
        endTime: entry.endTime,
        durationHours: parseFloat(durationHours.toFixed(2)),
        category: String(entry.category).toLowerCase(),
        subCategory: entry.subCategory ? String(entry.subCategory).toLowerCase() : null,
        description: entry.description || ''
      };
    })
    .filter(entry => entry !== null);
}

module.exports = {
  parseTimeEntries
};
