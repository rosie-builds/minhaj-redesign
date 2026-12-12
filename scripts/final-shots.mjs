import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

const BASE = 'http://localhost:5199'
const DL = '/downloads/minhaj-shots'
mkdirSync('screenshots', { recursive: true })
mkdirSync(DL, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1'],
  defaultViewport: { width: 1440, height: 900 },
})
const page = await browser.newPage()
const settle = (ms = 700) => new Promise((r) => setTimeout(r, ms))
const fontReady = () => page.evaluate(() => document.fonts.ready).catch(() => {})

const full = async (paths) => {
  await fontReady()
  await settle(900)
  const vp = page.viewport()
  const h = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight))
  await page.setViewport({ ...vp, height: Math.min(Math.max(h, 900), 6800) })
  await settle(500)
  for (const p of paths) await page.screenshot({ path: p })
  await page.setViewport(vp)
  await settle(200)
}
const view = async (paths) => {
  await fontReady()
  await settle(800)
  for (const p of paths) await page.screenshot({ path: p })
}
const go = async (hash) => {
  await page.goto(`${BASE}/#${hash}`, { waitUntil: 'networkidle2' })
  await settle(1000)
}

// 1. home AR
await go('/')
await full(['screenshots/01-home-ar.png', `${DL}/01-home-desktop-full.png`])
await view([`${DL}/02-home-desktop-fold.png`])

// hover state (viewport shot after scrolling to the grid)
await page.evaluate(() => window.scrollTo(0, 980))
await settle(500)
await page.hover('.grid-courses .course-card:nth-child(2) .cc-media')
await settle(700)
await page.screenshot({ path: `${DL}/03-card-hover.png` })

// 2. home EN
await page.evaluate(() => window.scrollTo(0, 0))
await go('/')
await page.click('.langswitch button:last-child')
await settle(900)
await full(['screenshots/02-home-en.png', `${DL}/04-home-en.png`])
await page.click('.langswitch button:first-child')
await settle(600)

// 3. course page
await go('/course/python-basics')
await full(['screenshots/03-course.png', `${DL}/05-course-desktop.png`])

// 4. sign in as seeded student
await go('/signin')
await view([`${DL}/06-signin.png`])
await page.type('#email', 'sara.ahmed@example.com')
await page.type('#name', 'سارة أحمد')
await page.click('form button[type=submit]')
await settle(1000)

// 5. my courses
await go('/my')
await full(['screenshots/05-my-courses.png', `${DL}/07-my-courses.png`])

// 6. lesson player
await go('/learn/python-basics')
await full(['screenshots/06-learn.png'])

// 7. checkout
await go('/checkout/ui-ux-foundations')
await full([`${DL}/08-checkout.png`])
await page.click('.btn-accent')
await settle(1200)
await full(['screenshots/07-checkout.png', `${DL}/09-checkout-ref.png`])

// 8. admin
await go('/admin/login')
await full(['screenshots/08-admin-login.png'])
await page.type('#admin-email', 'admin@minhaj.app')
await page.type('#admin-password', 'minhaj2026')
await page.click('form button[type=submit]')
await settle(1000)
await go('/admin')
await full(['screenshots/09-admin-overview.png', `${DL}/10-admin-overview.png`])
await go('/admin/courses')
await full(['screenshots/10-admin-courses.png'])
await page.click('table tbody tr a')
await settle(900)
await full(['screenshots/11-admin-course-editor.png'])
await go('/admin/students')
await full(['screenshots/12-admin-students.png'])
await page.click('table tbody tr button')
await settle(700)
await view(['screenshots/13-admin-student-detail.png'])
await go('/admin/revenue')
await full(['screenshots/14-admin-revenue.png'])

// 9. mobile
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
await go('/')
await full(['screenshots/15-mobile.png', `${DL}/11-mobile-home-full.png`])
await view([`${DL}/12-mobile-fold.png`])
await page.evaluate(() => document.getElementById('catalog')?.scrollIntoView())
await settle(600)
await page.evaluate(() => window.scrollBy(0, 140))
await settle(500)
await page.screenshot({ path: `${DL}/13-mobile-cards.png` })
await go('/course/data-analysis')
await view([`${DL}/14-mobile-course.png`])

await browser.close()
console.log('all shots done')
