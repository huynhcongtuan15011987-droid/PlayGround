import { createRequire } from 'node:module'
import { readFileSync, mkdirSync, realpathSync } from 'node:fs'
import { resolve, join, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const project = fileURLToPath(new URL('.', pathToFileURL(resolve(process.argv[1]))))
const url = process.env.CAPTURE_URL
const output = process.env.CAPTURE_DIR
let browser
let exitCode = 1
let failure = null

function defect(message) {
  const error = new Error(message)
  error.exitCode = 1
  throw error
}
function temporary(message, cause) {
  const error = new Error(message, cause ? { cause } : undefined)
  error.exitCode = 75
  throw error
}

try {
  if (!url || !output) defect('Set CAPTURE_URL and CAPTURE_DIR.')
  let target
  try { target = new URL(url) } catch { defect('CAPTURE_URL must be an absolute HTTP(S) URL.') }
  if (!['http:', 'https:'].includes(target.protocol)) defect('CAPTURE_URL must use HTTP or HTTPS.')
  const outputPath = resolve(output)
  const projectPath = realpathSync(project)
  const inside = relative(projectPath, outputPath)
  if (inside === '' || (!inside.startsWith(`..${process.platform === 'win32' ? '\\' : '/'}`) && inside !== '..' && !isAbsolute(inside))) {
    defect('CAPTURE_DIR must be outside the project directory.')
  }
  mkdirSync(outputPath, { recursive: true })

  const runtime = join(process.env.HOME || '', '.local/share/omgithub-playwright')
  const require = createRequire(join(runtime, 'package.json'))
  let chromium, config
  try {
    ({ chromium } = require('playwright'))
    const configPath = join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json')
    config = JSON.parse(readFileSync(configPath, 'utf8'))
    if (process.platform === 'linux') {
      process.env.DISPLAY ||= ':' + readFileSync(join(runtime, 'display'), 'utf8').trim()
    }
  } catch (error) {
    temporary('Playwright browser runtime is unavailable.', error)
  }

  try {
    browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 })
  } catch (error) {
    temporary('Could not launch the capture browser.', error)
  }

  for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    let page
    try {
      try {
        page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
      } catch (error) {
        temporary(`Could not create a browser page for ${name} capture.`, error)
      }
      page.setDefaultTimeout(20000)
      const pageErrors = []
      page.on('pageerror', error => pageErrors.push(error.message))
      let response
      try {
        response = await page.goto(target.href, { waitUntil: 'load', timeout: 45000 })
      } catch (error) {
        temporary(`Navigation failed for ${name} capture.`, error)
      }
      if (!response || !response.ok()) {
        const status = response?.status()
        if (!status || status === 408 || status === 429 || status >= 500) {
          temporary(`Preview navigation returned HTTP ${status ?? 'no response'}.`)
        }
        defect(`Preview returned HTTP ${status} for ${name} capture.`)
      }

      try {
        await page.locator('#board').waitFor({ state: 'visible', timeout: 15000 })
        await page.waitForFunction(() => {
          const board = document.querySelector('#board')
          return document.readyState === 'complete' && document.fonts.status === 'loaded' &&
            board && board.querySelectorAll('.tile').length === 24 &&
            document.querySelector('#roll') && document.querySelector('#turn')?.textContent?.trim()
        }, { timeout: 15000 })
      } catch (error) {
        defect(`Game did not render correctly in ${name} view: ${error.message}`)
      }
      if (pageErrors.length) defect(`Game JavaScript error in ${name} view: ${pageErrors.join('; ')}`)
      await page.screenshot({ path: join(outputPath, `final-${name}.png`), fullPage: true, timeout: 30000 })
      console.log(`Saved ${join(outputPath, `final-${name}.png`)}`)
    } catch (error) {
      if (error.exitCode) throw error
      if (!browser?.isConnected() || error.name === 'TimeoutError') temporary(`Browser capture failed for ${name} view.`, error)
      throw error
    } finally {
      if (page && !page.isClosed()) await page.close().catch(() => {})
    }
  }
  exitCode = 0
} catch (error) {
  failure = error
  exitCode = error.exitCode || 1
} finally {
  if (browser) {
    try { await browser.close() }
    catch (error) {
      if (exitCode === 0) {
        failure = error
        exitCode = 75
      }
    }
  }
}
if (failure) console.error(failure)
process.exitCode = exitCode
