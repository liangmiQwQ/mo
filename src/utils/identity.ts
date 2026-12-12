import { x } from 'tinyexec'

import { error } from './error.ts'

const githubHost = 'github.com'

/**
 * Reads the login saved by `gh auth login` from `~/.config/gh/hosts.yml`.
 * No network request is made, so it works offline and costs one local process.
 */
export async function getGhConfigUser(): Promise<string | null> {
  return runGh(['config', 'get', 'user', '--host', githubHost])
}

export async function requireGhApiUser(): Promise<string> {
  return (
    (await getGhApiUser()) ??
    error('Failed to get GitHub authenticated user. Run `gh auth login` first.')
  )
}

/**
 * Asks the GitHub API which account `gh` is using right now.
 *
 * It needs the network, but it honours `GH_TOKEN`, so it stays the source of truth for
 * commands that must match the identity `gh` will actually use, like `fork` and `init`.
 */
async function getGhApiUser(): Promise<string | null> {
  return runGh(['api', 'user', '--jq', '.login'])
}

async function runGh(args: string[]): Promise<string | null> {
  try {
    const result = await x('gh', args, { throwOnError: false })
    if (result.exitCode !== 0) {
      return null
    }

    const output = result.stdout.trim()
    return output === '' ? null : output
  } catch {
    // Gh is not installed, so no identity can be read.
    return null
  }
}
