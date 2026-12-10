import { chromium } from 'playwright'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const pairs = ['home', 'about', 'work', 'case-studies', 'human', 'postcards']
const base = 'docs/phase8/visual-qa'
await mkdir(`${base}/differences`, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const measurements = []

try {
  for (const name of pairs) {
    const localPath = name === 'home' ? `${base}/local-after/home-1440x900.png` : `${base}/local-after/routes/${name}-1440x900.png`
    const [reference, local] = await Promise.all([
      readFile(`${base}/reference/${name}-1440x900.png`),
      readFile(localPath),
    ])
    await page.setContent('<meta charset="utf-8"><canvas id="pair"></canvas>')
    const result = await page.evaluate(async ({ referenceUrl, localUrl }) => {
      const load = src => new Promise((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = reject; image.src = src })
      const [a, b] = await Promise.all([load(referenceUrl), load(localUrl)])
      const width = Math.min(a.naturalWidth, b.naturalWidth), height = Math.min(a.naturalHeight, b.naturalHeight)
      const pair = document.querySelector('#pair')
      pair.width = width * 2; pair.height = height
      const pairContext = pair.getContext('2d')
      pairContext.drawImage(a, 0, 0, width, height); pairContext.drawImage(b, width, 0, width, height)
      const diff = document.createElement('canvas'); diff.width = width; diff.height = height
      const ctx = diff.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(a, 0, 0, width, height)
      const left = ctx.getImageData(0, 0, width, height).data
      ctx.clearRect(0, 0, width, height); ctx.drawImage(b, 0, 0, width, height)
      const right = ctx.getImageData(0, 0, width, height).data
      const output = ctx.createImageData(width, height)
      let changed = 0, total = 0
      for (let i = 0; i < left.length; i += 4) {
        const dr = Math.abs(left[i] - right[i]), dg = Math.abs(left[i + 1] - right[i + 1]), db = Math.abs(left[i + 2] - right[i + 2])
        const magnitude = Math.max(dr, dg, db)
        if (magnitude > 24) changed++
        total += dr + dg + db
        output.data[i] = magnitude; output.data[i + 1] = Math.max(0, magnitude - 72); output.data[i + 2] = 0; output.data[i + 3] = 255
      }
      ctx.putImageData(output, 0, 0)
      return {
        width, height, changedPixelsOver24: changed, changedPixelRatio: changed / (width * height), meanAbsoluteRgbError: total / (width * height * 3),
        sideBySide: pair.toDataURL('image/png').split(',')[1], difference: diff.toDataURL('image/png').split(',')[1],
      }
    }, {
      referenceUrl: `data:image/png;base64,${reference.toString('base64')}`,
      localUrl: `data:image/png;base64,${local.toString('base64')}`,
    })
    await writeFile(`${base}/differences/${name}-side-by-side.png`, Buffer.from(result.sideBySide, 'base64'))
    await writeFile(`${base}/differences/${name}-unmasked-diff.png`, Buffer.from(result.difference, 'base64'))
    delete result.sideBySide; delete result.difference
    measurements.push({ name, reference: `../reference/${name}-1440x900.png`, local: name === 'home' ? '../local-after/home-1440x900.png' : `../local-after/routes/${name}-1440x900.png`, ...result })
  }
  await writeFile(`${base}/differences/measurements.json`, JSON.stringify({ capturedAt: new Date().toISOString(), method: 'Unmasked RGB absolute difference; per-pixel maximum channel > 24 marks changed. Comparison is informational and includes intentional identity/content changes.', measurements }, null, 2))
  console.log(JSON.stringify(measurements, null, 2))
} finally {
  await browser.close()
}
