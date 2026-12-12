import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const BASE = process.env.SHOT_BASE || 'http://localhost:5199'
const OUT = 'screenshots'
mkdirSync(OUT, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1'],
  defaultViewport: { width: 1440, height: 900 },
})

const page = await browser.newPage()
const settle = async (ms = 500) => {
  await page.evaluate(() => document.fonts.ready).catch(() => {})
  await new Promise((r) => setTimeout(r, ms))
}
// RTL pages break puppeteer's fullPage capture, so grow the viewport instead
const shot = async (name, full = true) => {
  await settle()
  const viewport = page.viewport()
  if (full) {
    const height = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight))
    await page.setViewport({ ...viewport, height: Math.min(Math.max(height, 900), 4200) })
    await settle(250)
  }
  await page.screenshot({ path: `${OUT}/${name}.png` })
  if (full) {
    await page.setViewport(viewport)
    await settle(150)
  }
  console.log('shot', name)
}
const go = async (hash, ms = 700) => {
  await page.goto(`${BASE}/#${hash}`, { waitUntil: 'networkidle2' })
  await settle(ms)
}

// 1. catalogue, Arabic
await go('/')
await shot('01-home-ar')

// 2. catalogue, English
await page.click('.langswitch button:last-child')
await shot('02-home-en')
await page.click('.langswitch button:first-child')

// 3. course page
await go('/course/python-basics')
await shot('03-course')

// 4. sign in as a seeded student
await go('/signin')
await page.type('#email', 'sara.ahmed@example.com')
await page.type('#name', 'سارة أحمد')
await page.click('form button[type=submit]')
await settle(800)

// 5. my courses
await go('/my')
await shot('05-my-courses')

// 6. lesson player
await go('/learn/python-basics')
await shot('06-learn')

// 7. checkout with a Fawry reference
await go('/checkout/ui-ux-foundations')
await page.click('.btn-accent')
await page.waitForSelector('.ref-code', { timeout: 8000 })
await shot('07-checkout')

// 8. admin login
await go('/admin/login')
await shot('08-admin-login')
await page.type('#admin-email', 'admin@minhaj.app')
await page.type('#admin-password', 'minhaj2026')
await page.click('form button[type=submit]')
await settle(900)

// 9. admin overview
await go('/admin')
await shot('09-admin-overview')

// 10. admin courses
await go('/admin/courses')
await shot('10-admin-courses')

// 11. course editor
await page.click('table tbody tr a')
await settle(900)
await shot('11-admin-course-editor')

// 12. students + detail
await go('/admin/students')
await shot('12-admin-students')
await page.click('table tbody tr button')
await settle(600)
await page.screenshot({ path: `${OUT}/13-admin-student-detail.png`, fullPage: false })
console.log('shot 13-admin-student-detail')

// 14. revenue
await go('/admin/revenue')
await shot('14-admin-revenue')

// 15. mobile catalogue
await page.setViewport({ width: 390, height: 844, isMobile: true })
await go('/')
await shot('15-mobile')

await browser.close()
