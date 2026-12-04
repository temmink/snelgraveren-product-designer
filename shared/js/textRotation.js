/**
 * Rotating TEXT — one rule for the template builder and the customer designer.
 *
 * 1. Dragging the rotate handle of a text snaps to 15° steps. Without it,
 *    landing on exactly 90° for a vertical engraving strip was luck (wp.org
 *    support, 2026-12: the merchant's "90°" text was off by a degree or two
 *    and nobody could see it, because no field showed the angle). Hold Shift
 *    while starting the drag to rotate freely.
 * 2. The angle FIELD (builder layer panel, designer Edit tab) rotates about
 *    the text's centre — what the handle does — via rotateAroundCenter(), so
 *    typing 90 turns the text in place instead of swinging it round a corner.
 *
 * Only text: image and SVG rotation is unchanged.
 */

export const TEXT_SNAP_ANGLE = 15;

/** Degrees, rounded to whole degrees and normalised to 0–359. */
export function normalizeAngle(angle) {
  const a = Number(angle);
  if (!Number.isFinite(a)) return 0;
  return ((Math.round(a) % 360) + 360) % 360;
}

/**
 * Text in either app: Fabric text objects (straight and curved — curved text
 * is an IText on a path) and the Hershey engraving text, which is a Path.
 */
export function isTextLikeObject(obj) {
  if (!obj) return false;
  const type = String(obj.type || '').toLowerCase();
  if (type === 'i-text' || type === 'itext' || type === 'text' || type === 'textbox') return true;
  const d = obj.data || {};
  return d.layerType === 'text'
    || d.elementType === 'text'
    || d.elementType === 'curved-text'
    || d.elementType === 'engraving-text';
}

/**
 * Snap text rotation to TEXT_SNAP_ANGLE steps on this canvas. Decided per
 * drag on `before:transform` (Fabric reads `snapAngle` off the target on every
 * rotation step), so it also covers objects restored from a saved design —
 * `snapAngle` is not part of the serialized object.
 *
 * @returns {() => void} detach
 */
export function installTextRotationSnap(canvas) {
  const onBeforeTransform = ({ e, transform }) => {
    const target = transform?.target;
    if (!isTextLikeObject(target)) return;
    target.snapAngle = e?.shiftKey ? 0 : TEXT_SNAP_ANGLE;
  };
  canvas.on('before:transform', onBeforeTransform);
  return () => canvas.off('before:transform', onBeforeTransform);
}

/** Set an object's angle keeping its centre where it is (as the handle does). */
export function rotateAroundCenter(obj, angle) {
  const center = obj.getCenterPoint();
  obj.set('angle', normalizeAngle(angle));
  obj.setPositionByOrigin(center, 'center', 'center');
  obj.setCoords();
}
