export function normalizeCa(
  ca?: string
): string | undefined {
  if (!ca) return undefined;
  // If it's a single line with literal \n, replace with real newlines
  return ca.includes('\\n') ? ca.replace(/\\n/g, '\n') : ca;
}
