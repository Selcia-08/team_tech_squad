// fairnessCalculator.js
// Helper function to calculate fairness score based on delivery time and effort

export const calculateFairnessIndex = (stops, deliveryTimes) => {
  /**
   * Fairness Index Calculation:
   * - Base time: how long it SHOULD take (e.g., 5 min per stop)
   * - Actual time: how long it DID take
   * - Effort adjustments: stairs, waiting, traffic, etc.
   * 
   * Formula: (Expected Time / Actual Time) * Effort Multiplier
   * 
   * Example:
   * - Expected: 300 seconds (5 min)
   * - Actual: 250 seconds
   * - No extra effort: 300/250 = 1.2x (GOOD - deserves bonus)
   * 
   * - Expected: 300 seconds
   * - Actual: 350 seconds
   * - With stairs effort: 350 * 0.9 (adjust for effort) = 315
   * - 300/315 = 0.95x (ACCEPTABLE)
   */

  if (!stops || stops.length === 0) return 1.0;

  let totalExpectedTime = 0;
  let totalActualTime = 0;
  let effortMultiplier = 1.0;
  let completedCount = 0;

  stops.forEach(stop => {
    if (stop.status === 'completed') {
      // Expected time: 5 minutes per delivery
      const expectedTime = 300; // 5 min in seconds
      totalExpectedTime += expectedTime;

      // Actual time from delivery
      const actualTime = deliveryTimes[stop.id] || expectedTime;
      totalActualTime += actualTime;
      completedCount++;

      // Effort adjustments (reduce actual time for extra efforts)
      if (stop.selectedEfforts && stop.selectedEfforts.length > 0) {
        stop.selectedEfforts.forEach(effort => {
          if (effort === 'Stairs') effortMultiplier *= 0.95; // 5% adjustment
          if (effort === 'Weight') effortMultiplier *= 0.93; // 7% adjustment
          if (effort === 'Waiting') effortMultiplier *= 0.90; // 10% adjustment
          if (effort === 'Address') effortMultiplier *= 0.92; // 8% adjustment
        });
      }
    }
  });

  if (completedCount === 0) return 1.0;

  // Calculate adjusted actual time
  const adjustedActualTime = totalActualTime * effortMultiplier;

  // Fairness index
  const fairnessIndex = totalExpectedTime / adjustedActualTime;

  // Cap at reasonable bounds
  return Math.min(fairnessIndex, 2.0); // Max 2.0x bonus
};

export const calculateTodayEffortScore = (stops) => {
  /**
   * Effort Score: 0-100
   * - Base: 50 points
   * - Per completed delivery: +20 points
   * - Per extra effort (stairs, weight, etc): +5 points
   * - Bonus if all deliveries completed
   */

  if (!stops || stops.length === 0) return 0;

  let score = 50; // Base
  let completedCount = 0;
  let totalEffortItems = 0;

  stops.forEach(stop => {
    if (stop.status === 'completed') {
      completedCount++;
      score += 20; // Per delivery

      if (stop.selectedEfforts && stop.selectedEfforts.length > 0) {
        totalEffortItems += stop.selectedEfforts.length;
        score += stop.selectedEfforts.length * 5; // Per effort item
      }
    }
  });

  // Bonus if all completed
  if (completedCount === stops.length && stops.length > 0) {
    score += 10;
  }

  return Math.min(score, 100); // Cap at 100
};

export const formatTimeSeconds = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
};