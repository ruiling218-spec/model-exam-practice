export function buildJobResult(payload) {
  const task = String(payload.task ?? '').trim();

  return {
    normalizedTask: task.toUpperCase(),
    checksum: [...task].reduce((sum, character) => sum + character.charCodeAt(0), 0),
  };
}
