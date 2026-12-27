import { build } from 'esbuild'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
const data = (file, type) =>
  'data:' + type + ';base64,' + readFileSync('assets/' + file).toString('base64')
const index = readFileSync('index.html', 'utf8')
const { outputFiles } = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  write: false,
  target: 'es2020',
})
const js = outputFiles[0].text.replaceAll('</script', '<\\/script')
const html = index
  .replace('./assets/bait.woff2', data('bait.woff2', 'font/woff2'))
  .replace('src="./src/main.js">', () => '>' + js)
mkdirSync('dist', { recursive: true })
writeFileSync(
  'dist/index.html',
  html.replace(
    '</body>',
    () =>
      '<!--\n' +
      readFileSync('assets/qr-license.txt', 'utf8') +
      readFileSync('assets/OFL.txt', 'utf8') +
      '\n--></body>',
  ),
)
console.log('Built self-contained dist/index.html')
