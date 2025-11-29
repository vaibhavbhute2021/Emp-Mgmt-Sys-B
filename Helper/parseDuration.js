// helper simple duration parsers (small utilities)
function parseDurationMs(spec) {
  // accepts '15m' '7d' etc. fallback to minutes
  if (!spec) return 15 * 60 * 1000;
  if (spec.endsWith('ms')) return parseInt(spec.slice(0, -2), 10);
  if (spec.endsWith('s')) return parseInt(spec.slice(0, -1), 10) * 1000;
  if (spec.endsWith('m')) return parseInt(spec.slice(0, -1), 10) * 60 * 1000;
  if (spec.endsWith('h')) return parseInt(spec.slice(0, -1), 10) * 60 * 60 * 1000;
  if (spec.endsWith('d')) return parseInt(spec.slice(0, -1), 10) * 24 * 60 * 60 * 1000;
  return parseInt(spec, 10) || (15 * 60 * 1000);
}

export default parseDurationMs;