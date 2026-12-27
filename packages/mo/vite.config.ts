import { liangmi } from '@liangmi/vp-config'
import vue from '@vitejs/plugin-vue'

export default liangmi({
  pack: {
    plugins: [vue()],
    entry: {
      mo: 'src/mo.ts',
      'mo-get-root': 'src/mo-get-root.ts',
      'mo-inner': 'src/mo-inner.ts'
    },
    clean: ['dist', 'skills', '../moi/dist'],
    copy: [
      { from: ['../../README.md', '../../skills', '../../config_schema.json'], to: '.' },
      { from: ['dist', '../../config_schema.json'], to: '../moi' }
    ]
  }
})
