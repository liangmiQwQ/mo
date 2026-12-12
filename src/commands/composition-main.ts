import type { GlobalUserConfig } from '../utils/config.ts'
import { error } from '../utils/error.ts'
import { parseGitHubRepo, resolveCloneRepo } from '../utils/github.ts'
import { cloneRepo } from './clone.ts'
import { forkRepo } from './fork.ts'
import type { ForkOptions } from './fork.ts'

const mainCommands = ['clone', 'fork'] as const
export type CompositionMainCommand = (typeof mainCommands)[number]

export type CompositionOptions = ForkOptions

export interface CompositionTarget {
  path: string
}

export async function runCompositionMainCommand(
  mainCommand: CompositionMainCommand,
  repo: string,
  config: GlobalUserConfig,
  options: CompositionOptions
): Promise<CompositionTarget> {
  if (mainCommand === 'clone') {
    if (options.org || options.name) {
      error('`mo composition clone` does not support fork options.')
    }
    const parsed = await resolveCloneRepo(repo)
    return { path: await cloneRepo(parsed, config) }
  }

  return { path: await forkRepo(parseGitHubRepo(repo), config, options) }
}

export function parseCompositionMainCommand(command: string): CompositionMainCommand {
  if (mainCommands.includes(command as CompositionMainCommand)) {
    return command as CompositionMainCommand
  }

  return error(
    `Invalid composition main command "${command}". Supported: ${mainCommands.join(', ')}`
  )
}
