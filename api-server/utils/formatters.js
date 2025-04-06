/**
 * Formats a YouTube ISO 8601 duration string to a human-readable format
 * @param {string} duration - YouTube ISO 8601 duration (e.g., "PT1H30M15S")
 * @returns {string} - Formatted duration (e.g., "1:30:15" or "30:15")
 */
export const formatDuration = (duration) => {
  if (!duration) return '0:00';
  
  // Remove the "PT" prefix
  let durationString = duration.substring(2);
  
  let hours = 0;
  let minutes = 0;
  let seconds = 0;
  
  // Extract hours if present
  if (durationString.includes('H')) {
    const hoursPart = durationString.split('H')[0];
    hours = parseInt(hoursPart, 10);
    durationString = durationString.split('H')[1];
  }
  
  // Extract minutes if present
  if (durationString.includes('M')) {
    const minutesPart = durationString.split('M')[0];
    minutes = parseInt(minutesPart, 10);
    durationString = durationString.split('M')[1];
  }
  
  // Extract seconds if present
  if (durationString.includes('S')) {
    const secondsPart = durationString.split('S')[0];
    seconds = parseInt(secondsPart, 10);
  }
  
  // Format the duration string
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  } else {
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }
};

/**
 * Formats a view count to a human-readable format
 * @param {number} count - The view count
 * @returns {string} - Formatted view count (e.g., "1.5M", "300K", "1.2B")
 */
export const formatCount = (count) => {
  if (!count) return '0';
  
  if (count >= 1_000_000_000) {
    return `${(count / 1_000_000_000).toFixed(1)}B`;
  } else if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}M`;
  } else if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1)}K`;
  } else {
    return count.toString();
  }
};

export default {
  formatDuration,
  formatCount,
}; 