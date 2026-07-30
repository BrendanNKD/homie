export function canonicalMigrationContent(source) {
  const carriageReturn = String.fromCharCode(13);
  return source.split(`${carriageReturn}\n`).join("\n").split(carriageReturn).join("\n");
}
