// Pure layout math for the Projects fan.
// Kept framework-free so the geometry can be checked with plain Node.
//
// The fan is centred on the middle card. Given the strip width W and the
// number of cards N, this picks a card width and a step (horizontal distance
// between neighbours) so that the outermost card - including its rotation -
// stays at least SIDE_PADDING away from both edges of the strip.

export const FAN_MIN_WIDTH = 900; // below this the carousel is used instead
export const SIDE_PADDING = 24; // required gap between the fan and the viewport
export const SHADOW_MARGIN = 24; // extra room reserved for the card shadows
export const TOP_OFFSET = 48; // matches .project-card top in fan mode

const CARD_PADDING = 10; // .project-img padding
const BAR_H = 20; // .shot-frame--card browser bar
const CAPTION_H = 49; // .project-caption
const BORDERS = 2; // card top + bottom border
const FRAME_RATIO = 10 / 16; // .shot-screen aspect ratio (16:10)
const MIN_SCALE = 0.7; // cards never shrink below ~70% of full size
const TARGET_OVERLAP = 0.35; // preferred step as a fraction of card width
const MAX_STEP = 0.82; // never leave a gap between neighbours
const Y_STEPS = [0, 10, 26]; // vertical drop by distance from the centre

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function isCarousel(width) {
  return width > 0 && width < FAN_MIN_WIDTH;
}

export function fullCardWidth(stripWidth) {
  return Math.min(560, Math.max(200, stripWidth / 2.8));
}

export function cardHeight(cardWidth) {
  const screen = Math.max(0, cardWidth - CARD_PADDING * 2);
  return screen * FRAME_RATIO + BAR_H + CARD_PADDING * 2 + CAPTION_H + BORDERS;
}

// Per-card tilt shrinks as the fan gets wider, so outer cards stay nearly flat.
export function fanRotation(maxSpan) {
  return clamp(7 / Math.max(1, maxSpan), 1.2, 4.5);
}

export function yOffset(distance, count) {
  const scale = Math.min(1, 5 / Math.max(1, count));
  return Y_STEPS[Math.min(distance, Y_STEPS.length - 1)] * scale;
}

function halfSpan(cardWidth, height, angleRad) {
  return (cardWidth / 2) * Math.cos(angleRad) + (height / 2) * Math.sin(angleRad);
}

export function fanLayout(stripWidth, count) {
  if (!count || stripWidth <= 0) {
    return {
      cardWidth: 0,
      cardHeight: 0,
      step: 0,
      rotation: 0,
      mid: 0,
      stageHeight: 0,
    };
  }

  const mid = Math.floor(count / 2);
  const maxSpan = Math.max(mid, count - 1 - mid);
  const rotation = fanRotation(maxSpan);
  const outerRad = (maxSpan * rotation * Math.PI) / 180;
  const halfAvail = Math.max(0, stripWidth / 2 - SIDE_PADDING - SHADOW_MARGIN);

  const full = fullCardWidth(stripWidth);
  const min = full * MIN_SCALE;

  // Start from the full-size card and shrink only as much as needed to keep
  // the preferred overlap. The widest card that fits wins.
  let cardWidth = min;
  let step = 0;
  for (let width = full; width >= min; width -= 1) {
    const height = cardHeight(width);
    const half = halfSpan(width, height, outerRad);
    const room = halfAvail - half;
    if (room <= 0) continue;

    const fitStep = maxSpan === 0 ? width * MAX_STEP : room / maxSpan;
    const candidate = Math.min(width * MAX_STEP, fitStep);
    cardWidth = width;
    step = candidate;
    if (candidate >= width * TARGET_OVERLAP) break;
  }

  const height = cardHeight(cardWidth);
  const half = halfSpan(cardWidth, height, outerRad);
  if (maxSpan > 0) step = Math.min(step, Math.max(0, (halfAvail - half) / maxSpan));

  // Tallest point of the rotated cards, plus the shadow.
  let bottom = 0;
  for (let i = 0; i < count; i += 1) {
    const distance = Math.abs(i - mid);
    const angle = (distance * rotation * Math.PI) / 180;
    const halfRotatedHeight =
      (cardWidth / 2) * Math.sin(angle) + (height / 2) * Math.cos(angle);
    bottom = Math.max(
      bottom,
      TOP_OFFSET + yOffset(distance, count) + height / 2 + halfRotatedHeight
    );
  }

  return {
    cardWidth,
    cardHeight: height,
    step,
    rotation,
    mid,
    stageHeight: Math.ceil(bottom + SHADOW_MARGIN + 16),
  };
}
