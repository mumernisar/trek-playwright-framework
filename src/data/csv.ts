import { readFileSync } from 'node:fs'

/** Reads a simple CSV file (no quoted commas) into one object per row. */
export function readCsv(path: string): Record<string, string>[] {
  const [header, ...lines] = readFileSync(path, 'utf8').trim().split(/\r?\n/)
  const keys = header.split(',')
  return lines.map(line => Object.fromEntries(line.split(',').map((value, i) => [keys[i], value])))
}
