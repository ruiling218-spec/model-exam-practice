export function renderReleaseRollupCli(rollup) {
  const lines = [
    `summary total=${rollup.summary.total} active=${rollup.summary.active} failed=${rollup.summary.failed} blocked=${rollup.summary.blocked} prodSucceededMinutes=${rollup.summary.prodSucceededMinutes}`,
    'owners',
  ];

  for (const owner of rollup.owners) {
    lines.push(`- ${owner.owner} failed=${owner.failed} total=${owner.total}`);
  }

  lines.push('warnings');
  for (const warning of rollup.warnings) {
    lines.push(`- ${warning}`);
  }

  return lines.join('\n');
}
