import { liangmi } from '@liangmi/vp-config'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  ...(await liangmi()),
  pack: {
    workspace: ['packages/*']
  }
})
