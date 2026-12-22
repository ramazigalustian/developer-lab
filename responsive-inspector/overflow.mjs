export function inspectOverflow(items, width, tolerance = 1) {
  return items.filter(({left, right}) => left < -tolerance || right > width + tolerance)
    .map(({name, left, right}) => ({name, left: Math.max(0, -left), right: Math.max(0, right - width)}));
}

export function summarizeInspection(viewportWidth, documentWidth, findings, tolerance = 1) {
  const documentOverflow = Math.max(0, documentWidth - viewportWidth);
  const overflowPx = Math.ceil(Math.max(documentOverflow > tolerance ? documentOverflow : 0, ...findings.flatMap(item => [item.left, item.right]), 0));
  return {overflowPx, elementCount: findings.length, hasOverflow: overflowPx > 0};
}
