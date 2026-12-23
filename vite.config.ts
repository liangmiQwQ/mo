import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { liangmi } from '@liangmi/vp-config'
import vue from '@vitejs/plugin-vue'
import type { PackUserConfig } from 'vite-plus/pack'

interface PackageJson {
  [key: string]: unknown
  name: string
  version: string
}

const repoRoot = resolve(import.meta.dirname)
const moiOutputDir = resolve(repoRoot, 'dist-moi')

const vuePlugins = [vue()] as unknown as PackUserConfig['plugins']

export default await liangmi({
  pack: {
    // Keep the hand-written bin wrappers instead of the shebang-detected entry.
    exports: { bin: false },
    plugins: vuePlugins,
    entry: {
      mo: 'src/mo.ts',
      'mo-get-root': 'src/mo-get-root.ts',
      'mo-inner': 'src/mo-inner.ts'
    },
    hooks: {
      'build:done': buildMoiPackage
    }
  },
  run: {
    tasks: {
      cpack: {
        command: 'vp pack --root .',
        cache: {
          input: [{ auto: true }, '!dist-moi/**']
        }
      }
    }
  }
})

async function buildMoiPackage(): Promise<void> {
  const rootPackage = await readRootPackage()

  await rm(moiOutputDir, { recursive: true, force: true })
  await mkdir(resolve(moiOutputDir, 'bin'), { recursive: true })

  await cp(resolve(repoRoot, 'dist'), resolve(moiOutputDir, 'dist'), { recursive: true })
  await cp(resolve(repoRoot, 'config_schema.json'), resolve(moiOutputDir, 'config_schema.json'))
  await cp(resolve(repoRoot, 'LICENSE'), resolve(moiOutputDir, 'LICENSE'))
  await cp(resolve(repoRoot, 'packages/moi/README.md'), resolve(moiOutputDir, 'README.md'))

  await writeMoiBin('moi', 'mo')
  await writeMoiBin('moi-get-root', 'mo-get-root')
  await writeMoiBin('moi-inner', 'mo-inner')
  await writeMoiPackageJson(rootPackage)
}

async function readRootPackage(): Promise<PackageJson> {
  const content = await readFile(resolve(repoRoot, 'package.json'), 'utf8')
  return JSON.parse(content) as PackageJson
}

async function writeMoiBin(name: string, entry: string): Promise<void> {
  const content = ['#!/usr/bin/env node', `import '../dist/${entry}.mjs'`, ''].join('\n')

  await writeFile(resolve(moiOutputDir, 'bin', `${name}.mjs`), content, { mode: 0o755 })
}

async function writeMoiPackageJson(rootPackage: PackageJson): Promise<void> {
  const packageJson: PackageJson = {
    ...rootPackage,
    bin: {
      moi: './bin/moi.mjs',
      'moi-get-root': './bin/moi-get-root.mjs',
      'moi-inner': './bin/moi-inner.mjs'
    },
    description: 'Alias package for @liangmi/mo using moi CLI names',
    files: ['dist', 'bin', 'config_schema.json', 'README.md', 'LICENSE'],
    name: '@liangmi/moi',
    type: 'module'
  }
  for (const key of ['devDependencies', 'inlinedDependencies', 'packageManager', 'scripts']) {
    delete packageJson[key]
  }

  await writeFile(
    resolve(moiOutputDir, 'package.json'),
    `${JSON.stringify(packageJson, null, 2)}\n`
  )
}
