import { normalizeAngle } from '../../../../../shared/js/textRotation';

/**
 * The angle new customer text starts at in a zone (`zone.text_angle`, set in
 * the template builder's zone form). A narrow vertical engraving strip on a
 * cutting board wants 90 or 270, so the customer's own "Add text" does not
 * land across the strip and has to be rotated by hand (wp.org support,
 * 2026-12). Only the STARTING angle: the customer can still rotate it when the
 * template allows rotation.
 *
 * Template text layers carry their own `angle`; this is not applied to them.
 *
 * @param {object|null|undefined} zone
 * @returns {number} degrees, normalised to 0–359
 */
export function zoneTextAngle(zone) {
  return normalizeAngle(zone?.text_angle);
}

/**
 * Axis-aligned size of a w×h box rotated by `angle` degrees — what the
 * element actually occupies on the canvas, for placement before it exists.
 */
export function rotatedBoxSize(width, height, angle) {
  const r = (angle * Math.PI) / 180;
  const c = Math.abs(Math.cos(r));
  const s = Math.abs(Math.sin(r));
  return { width: width * c + height * s, height: width * s + height * c };
}
