export function rollupSessionsByLocalDay(sessions, offsetMinutes) {
  const sorted = sessions.sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  const totals = new Map();

  for (const session of sorted) {
    const started = new Date(session.startedAt);
    started.setUTCMinutes(started.getUTCMinutes() + offsetMinutes);
    const dayKey = session.startedAt.slice(0, 10);

    totals.set(dayKey, (totals.get(dayKey) ?? 0) + session.minutes);
  }

  return Array.from(totals.entries()).map(([day, minutes]) => ({ day, minutes }));
}
