import { defineConfig, presetUno, presetIcons } from 'unocss';
import { presetRadix } from 'unocss-preset-radix';

export default defineConfig({
  presets: [
    presetUno(),
    presetIcons({
      scale: 1.2,
      cdn: 'https://esm.sh/'
    }),
    presetRadix({
      palette: ['gray', 'blue', 'red', 'green'],
      aliases: {
        primary: 'blue',
        danger: 'red',
        success: 'green'
      },
      darkSelector: '.dark',
      lightSelector: ':root, .light'
    })
  ],
  shortcuts: {
    'btn': 'px-4 py-2 rounded-md font-medium transition-colors cursor-pointer',
    'btn-primary': 'btn bg-primary9 text-white hover:bg-primary10',
    'btn-outline': 'btn border border-primary7 text-primary11 hover:bg-primary3',
    'btn-ghost': 'btn text-gray11 hover:bg-gray3',
    'btn-danger': 'btn bg-danger9 text-white hover:bg-danger10',
    'card': 'bg-gray2 border border-gray6 rounded-lg p-4',
    'input-base': 'w-full px-3 py-2 bg-gray1 border border-gray7 rounded-md text-gray12 placeholder-gray9 focus:outline-none focus:ring-2 focus:ring-primary7'
  },
  theme: {
    fontFamily: {
      mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
    }
  }
});
