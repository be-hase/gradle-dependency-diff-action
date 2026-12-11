import fs from 'fs'
import path from 'path'

/**
 * Returns the absolute, sorted paths of regular files under `cwd` matching
 * `pattern`. Uses Node's built-in fs.promises.glob.
 */
export async function findFiles(
  pattern: string,
  cwd: string = process.cwd()
): Promise<string[]> {
  const files: string[] = []
  for await (const entry of fs.promises.glob(pattern, {
    cwd,
    withFileTypes: true
  })) {
    if (entry.isFile()) {
      files.push(path.join(entry.parentPath, entry.name))
    }
  }
  return files.sort()
}
