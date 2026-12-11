import { jest } from '@jest/globals'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { findFiles } from '../src/glob.js'

describe('glob.ts', () => {
  let tempDir: string

  beforeEach(() => {
    tempDir = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'glob-test-'))
    )
  })

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true })
  })

  function touch(...segments: string[]): string {
    const filePath = path.join(tempDir, ...segments)
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    fs.writeFileSync(filePath, '')
    return filePath
  }

  describe('findFiles', () => {
    it('returns sorted absolute paths of matching files under cwd', async () => {
      const root = touch('build', 'reports', 'project', 'dependencies.txt')
      const sub = touch('b', 'build', 'reports', 'project', 'dependencies.txt')
      const nested = touch(
        'a',
        'c',
        'build',
        'reports',
        'project',
        'dependencies.txt'
      )
      touch('a', 'build', 'reports', 'project', 'other.txt')
      // a directory whose name matches the pattern must be ignored
      fs.mkdirSync(
        path.join(
          tempDir,
          'd',
          'build',
          'reports',
          'project',
          'dependencies.txt'
        ),
        {
          recursive: true
        }
      )

      const files = await findFiles(
        '**/build/reports/project/dependencies.txt',
        tempDir
      )

      expect(files).toEqual([nested, sub, root])
    })

    it('defaults cwd to process.cwd()', async () => {
      const file = touch('x', 'result.txt')
      const cwd = jest.spyOn(process, 'cwd').mockReturnValue(tempDir)
      try {
        expect(await findFiles('**/*.txt')).toEqual([file])
      } finally {
        cwd.mockRestore()
      }
    })

    it('returns an empty array when nothing matches', async () => {
      expect(await findFiles('**/*.txt', tempDir)).toEqual([])
    })
  })
})
