import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const baseUrl = process.argv[2] || 'http://127.0.0.1:5173/whisper/'
const widths = [390, 768, 1024, 1440, 1920]
const themes = ['light', 'dark']

await mkdir('qa-screenshots', { recursive: true })
const browser = await chromium.launch({ headless: true })
const failures = []

for (const theme of themes) {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: width < 900 ? 844 : 900 }, colorScheme: theme })
    const consoleMessages = []
    const failedRequests = []

    page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning') consoleMessages.push(`${message.type()}: ${message.text()}`)
    })
    page.on('requestfailed', (request) => failedRequests.push(`${request.url()} :: ${request.failure()?.errorText || 'failed'}`))
    page.on('response', (response) => {
      if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`)
    })

    await page.goto(baseUrl, { waitUntil: 'networkidle' })
    await page.evaluate((selectedTheme) => {
      document.documentElement.dataset.theme = selectedTheme
    }, theme)
    await page.evaluate(async () => {
      const total = document.documentElement.scrollHeight
      for (let y = 0; y <= total; y += 360) {
        window.scrollTo({ top: y, behavior: 'instant' })
        await new Promise((r) => setTimeout(r, 70))
      }
      window.scrollTo({ top: total, behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 120))
      window.scrollTo({ top: 0, behavior: 'instant' })
    })
    await page.waitForTimeout(650)

    const metrics = await page.evaluate(() => {
      const mainShell = document.querySelector('.portfolio-shell')
      const shellRect = mainShell?.getBoundingClientRect()
      const svgs = Array.from(document.querySelectorAll('svg'))
        .filter((svg) => {
          const rect = svg.getBoundingClientRect()
          return rect.width > 0 && rect.height > 0
        })
        .map((svg) => {
          const rect = svg.getBoundingRect?.() || svg.getBoundingClientRect()
          return {
            width: rect.width,
            height: rect.height,
            className: svg.className?.baseVal || svg.getAttribute('class') || '',
          }
        })

      const mainText = Array.from(document.querySelectorAll('.portfolio-shell h1,.portfolio-shell h2,.portfolio-shell h3,.portfolio-shell p,.portfolio-shell a,.portfolio-shell button'))
        .filter((element) => !element.classList.contains('skip-link'))
        .filter((element) => element.getBoundingClientRect().width > 0)
        .map((element) => ({ left: element.getBoundingClientRect().left, text: (element.textContent || '').trim().slice(0, 40), className: element.className?.toString() || '' }))
        .filter((item) => Number.isFinite(item.left) && item.left > 0)

      return {
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        shellLeft: shellRect?.left ?? null,
        shellRight: shellRect?.right ?? null,
        leftMinimum: mainText.length ? Math.min(...mainText.map((item) => item.left)) : null,
        leftElement: mainText.length ? mainText.sort((a, b) => a.left - b.left)[0] : null,
        heroGrid: getComputedStyle(document.querySelector('.portfolio-hero')).display,
        skillsGrid: getComputedStyle(document.querySelector('.skills-grid')).display,
        timelineGrid: getComputedStyle(document.querySelector('.experience-layout')).display,
        feedbackGrid: getComputedStyle(document.querySelector('.feedback-section')).display,
        footerGrid: getComputedStyle(document.querySelector('.footer-main')).display,
        svgs,
      }
    })

    await page.screenshot({
      path: `qa-screenshots/${theme}-${width}.png`,
      fullPage: true,
    })

    if (metrics.scrollWidth > metrics.viewportWidth) {
      failures.push(`${theme}/${width}: horizontal overflow ${metrics.scrollWidth} > ${metrics.viewportWidth}`)
    }
    if (metrics.leftMinimum !== null && metrics.leftMinimum < 15) {
      failures.push(`${theme}/${width}: main content touches viewport (left=${metrics.leftMinimum.toFixed(1)}px)`)
    }
    for (const svg of metrics.svgs) {
      const isTechnology = svg.className.includes('technology-svg-icon')
      const isOrbit = svg.className.includes('orbit-ring')
      const isArtwork = svg.className.includes('about-artwork-svg') || svg.className.includes('project-wireframe-svg')
      if (isTechnology && (svg.width > 64 || svg.height > 64)) {
        failures.push(`${theme}/${width}: technology SVG too large ${svg.width}x${svg.height}`)
      }
      if (!isOrbit && !isArtwork && svg.width > 160 && !svg.className.includes('orbit')) {
        failures.push(`${theme}/${width}: non-orbit SVG too large ${svg.width}x${svg.height}`)
      }
    }
    for (const message of consoleMessages) {
      if (!message.includes('React Router Future Flag Warning')) {
        failures.push(`${theme}/${width}: ${message}`)
      }
    }
    if (failedRequests.length) {
      failures.push(`${theme}/${width}: ${failedRequests.join(' | ')}`)
    }

    console.log(JSON.stringify({ theme, width, ...metrics, consoleMessages, failedRequests }))
    await page.close()
  }
}

await browser.close()

if (failures.length) {
  console.error('\nQA FAILED')
  failures.forEach((failure) => console.error(`- ${failure}`))
  process.exit(1)
}

console.log('\nQA PASSED')
