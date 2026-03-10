/**
 * Wheel geometry and rotation math.
 * Pointer is fixed at top (12 o'clock); we rotate the wheel so the winning
 * segment ends up under the pointer.
 */

export interface WheelSegment {
  index: number;
  startAngle: number;
  endAngle: number;
  midAngle: number; // angle at center of segment (for label placement)
}

/**
 * Get segment angles in degrees. Segment 0 starts at top (0°) and goes clockwise.
 */
export function getSegmentAngles(optionCount: number): WheelSegment[] {
  const segmentAngle = 360 / optionCount;
  const segments: WheelSegment[] = [];

  for (let i = 0; i < optionCount; i++) {
    const startAngle = i * segmentAngle;
    const endAngle = (i + 1) * segmentAngle;
    const midAngle = startAngle + segmentAngle / 2;
    segments.push({ index: i, startAngle, endAngle, midAngle });
  }

  return segments;
}

/**
 * Compute final rotation (in degrees) so that the segment at winnerIndex
 * ends under the pointer (top). We rotate the wheel clockwise, so to bring
 * a segment to the top we need to rotate by (360 - midAngle) plus full spins.
 * Actually: pointer is at 0°. Segment i has midAngle at its center. To put
 * that under the pointer we need rotation = -midAngle (or 360 - midAngle for clockwise).
 * Standard: positive rotation = clockwise. So finalRotation = 360 - midAngle + fullTurns*360.
 */
export function getRotationForWinner(
  winnerIndex: number,
  optionCount: number,
  fullTurns: number = 6
): number {
  const segments = getSegmentAngles(optionCount);
  const segment = segments[winnerIndex];
  if (!segment) return 0;
  // Wheel rotates clockwise; pointer at top. To align segment center with top:
  const angleToTop = 360 - segment.midAngle;
  return fullTurns * 360 + angleToTop;
}

/**
 * Given total rotation (degrees) applied to the wheel, return the index of the
 * segment under the pointer (top). Use this to derive winner from actual
 * rotation so display and modal always match.
 */
export function getWinnerIndexFromRotation(
  totalRotationDeg: number,
  optionCount: number
): number {
  const segments = getSegmentAngles(optionCount);
  const normalizedAngle = ((360 - (totalRotationDeg % 360)) + 360) % 360;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (normalizedAngle >= seg.startAngle && normalizedAngle < seg.endAngle) return i;
  }
  return 0;
}

const EDGE_THRESHOLD_DEG = 10;   // treat as "on edge" if within this many degrees of boundary
const NUDGE_MIN_DEG = 6;         // minimum extra rotation so stop is clearly inside segment
const NUDGE_MAX_DEG = 18;        // maximum nudge

/**
 * If the final stop would land the pointer near the edge between two segments,
 * return an extra rotation (degrees) to add so the wheel rotates a bit more
 * and lands clearly inside the winning segment. Otherwise return 0.
 */
export function getEdgeNudge(targetRotation: number, optionCount: number): number {
  const segments = getSegmentAngles(optionCount);
  const segmentAngle = 360 / optionCount;
  const normalizedAngle = ((360 - (targetRotation % 360)) + 360) % 360;
  const winnerIndex = getWinnerIndexFromRotation(targetRotation, optionCount);
  const segment = segments[winnerIndex];
  if (!segment) return 0;

  let diff = normalizedAngle - segment.midAngle;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  const distFromCenter = Math.abs(diff);
  const edgeZone = segmentAngle / 2 - EDGE_THRESHOLD_DEG;
  const isNearEdge = edgeZone > 0 && distFromCenter >= edgeZone;
  if (!isNearEdge) return 0;

  // Nudge rotation so angle at top moves toward segment center: add (normalizedAngle - midAngle)
  let nudge = normalizedAngle - segment.midAngle;
  while (nudge > 180) nudge -= 360;
  while (nudge < -180) nudge += 360;
  const sign = nudge >= 0 ? 1 : -1;
  const magnitude = Math.min(NUDGE_MAX_DEG, Math.max(NUDGE_MIN_DEG, Math.abs(nudge)));
  return sign * magnitude;
}
