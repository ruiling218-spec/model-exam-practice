export function buildReleaseRollupWidget(rollup) {
  return {
    headline: `${rollup.summary.failed} failed / ${rollup.summary.active} active / ${rollup.summary.blocked} blocked`,
    topOwner: rollup.owners[0]?.owner ?? 'none',
    warningCount: rollup.warnings.length,
  };
}
