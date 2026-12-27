import { homedir } from 'node:os'
import { resolve } from 'node:path'

import pc from 'picocolors'

import mo from '../packages/mo/package.json' with { type: 'json' }
import moi from '../packages/moi/package.json' with { type: 'json' }

export const repoRoot = resolve(import.meta.dirname, '..')
export const binDir = resolve(homedir(), '.local/bin')
export const managedMarker = 'mo-dev-wrapper:managed'

export function getWrappers(script: 'install' | 'uninstall') {
  const group = process.argv.at(2)
  if (group !== 'mo' && group !== 'moi') {
    console.error(pc.red(`Usage: node scripts/${script}.ts <mo|moi>`))
    return process.exit(1)
  }

  const { bin } = group === 'mo' ? mo : moi
  return Object.entries(bin).map(([name, file]) => ({
    name,
    bin: resolve(repoRoot, 'packages', group, file)
  }))
}
