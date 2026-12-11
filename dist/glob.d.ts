/**
 * Returns the absolute, sorted paths of regular files under `cwd` matching
 * `pattern`. Uses Node's built-in fs.promises.glob.
 */
export declare function findFiles(pattern: string, cwd?: string): Promise<string[]>;
