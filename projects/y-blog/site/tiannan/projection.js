(() => {
'use strict';
/**
 * Project a DOM rectangle to a convex 2D quadrilateral with native CSS hit testing.
 * No libraries. Corner order: top-left, top-right, bottom-right, bottom-left.
 * All target coordinates are CSS pixels relative to the element's containing block.
 */
function rectToQuad(width, height, corners) {
  if (!(Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0)) {
    throw new TypeError('Source width and height must be positive finite numbers.');
  }
  if (!Array.isArray(corners) || corners.length !== 4) {
    throw new TypeError('Pass four corners in TL, TR, BR, BL order.');
  }
  const points = corners.map(point => Array.isArray(point)
    ? { x: point[0], y: point[1] }
    : { x: point?.x, y: point?.y });
  if (points.some(point => !Number.isFinite(point.x) || !Number.isFinite(point.y))) {
    throw new TypeError('Corner coordinates must be finite numbers.');
  }

  // A convex, nondegenerate quad has consistent nonzero cross-product signs.
  const extent = Math.max(
    ...points.map(point => point.x),
  ) - Math.min(...points.map(point => point.x));
  const verticalExtent = Math.max(...points.map(point => point.y)) - Math.min(...points.map(point => point.y));
  const scale = Math.max(extent, verticalExtent);
  const areaTolerance = Math.max(Number.MIN_VALUE, scale * scale * 1e-12);
  const crossProducts = points.map((point, index) => {
    const next = points[(index + 1) % 4];
    const after = points[(index + 2) % 4];
    return (next.x - point.x) * (after.y - next.y)
      - (next.y - point.y) * (after.x - next.x);
  });
  const direction = Math.sign(crossProducts[0]);
  if (!direction || crossProducts.some(value => Math.abs(value) <= areaTolerance || Math.sign(value) !== direction)) {
    throw new RangeError('Corners must form a convex, nondegenerate, consistently ordered quad.');
  }

  const [p0, p1, p2, p3] = points;
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const dy3 = p0.y - p1.y + p2.y - p3.y;
  const denominator = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(denominator) <= areaTolerance) {
    throw new RangeError('Degenerate quadrilateral: cannot solve its projection.');
  }
  // First solve a unit square, avoiding poor conditioning from a large source image.
  const gUnit = (dx3 * dy2 - dx2 * dy3) / denominator;
  const hUnit = (dx1 * dy3 - dx3 * dy1) / denominator;
  const a = (p1.x - p0.x + gUnit * p1.x) / width;
  const b = (p3.x - p0.x + hUnit * p3.x) / height;
  const c = p0.x;
  const d = (p1.y - p0.y + gUnit * p1.y) / width;
  const e = (p3.y - p0.y + hUnit * p3.y) / height;
  const f = p0.y;
  const g = gUnit / width;
  const h = hUnit / height;
  const homography = [a, b, c, d, e, f, g, h, 1];
  const cornerW = [1, 1 + gUnit, 1 + gUnit + hUnit, 1 + hUnit];
  if (cornerW.some(value => !Number.isFinite(value) || value <= 1e-10)) {
    throw new RangeError('The projection crosses or approaches its perspective horizon.');
  }

  // CSS is column-major. Matrix * [x,y,0,1] gives [X,Y,0,W].
  const matrix3d = [
    a, d, 0, g,
    b, e, 0, h,
    0, 0, 1, 0,
    c, f, 0, 1,
  ];
  const css = `matrix3d(${matrix3d.map(number => Object.is(number, -0) ? '0' : String(number)).join(',')})`;

  const inverse = [
    e - f * h, c * h - b, b * f - c * e,
    f * g - d, a - c * g, c * d - a * f,
    d * h - e * g, b * g - a * h, a * e - b * d,
  ];
  // This is the inverse up to a common scalar, which cancels in homogeneous division.
  function apply(matrix, x, y) {
    const w = matrix[6] * x + matrix[7] * y + matrix[8];
    if (Math.abs(w) < Number.EPSILON || !Number.isFinite(w)) {
      throw new RangeError('Point lies on the projection horizon.');
    }
    return {
      x: (matrix[0] * x + matrix[1] * y + matrix[2]) / w,
      y: (matrix[3] * x + matrix[4] * y + matrix[5]) / w,
    };
  }
  return {
    css,
    matrix3d,
    homography,
    project: (x, y) => apply(homography, x, y),
    unproject: (x, y) => apply(inverse, x, y),
  };
}


window.AtlasProjective={rectToQuad};
})();
