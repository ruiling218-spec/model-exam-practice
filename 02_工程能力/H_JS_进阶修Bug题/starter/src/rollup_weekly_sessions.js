function mondayWeekStart(date) {
  const copy = new Date(date);
  const day = copy.getUTCDay() || 7;
  copy.setUTCDate(copy.getUTCDate() - day + 1);
  return copy.toISOString().slice(0, 10);
}

export function rollupSessionsByLocalWeek(sessions, offsetMinutes) {
  const sorted = sessions.sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  const totals = new Map();

  for (const session of sorted) {
    const started = new Date(session.startedAt);
    started.setUTCMinutes(started.getUTCMinutes() + offsetMinutes);
    const weekStart = mondayWeekStart(new Date(session.startedAt));
    const current = totals.get(weekStart) ?? { weekStart, count: 0, minutes: 0 };

    current.count += 1;
    current.minutes += session.minutes;
    totals.set(weekStart, current);
  }

  return Array.from(totals.values()).sort((a, b) => a.weekStart.localeCompare(b.weekStart));
}
