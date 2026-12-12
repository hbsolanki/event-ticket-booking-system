import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, statSync } from 'node:fs'
import path from 'node:path'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'
const DEMO_USER_EMAIL = 'user@example.com'
const DEMO_USER_PASSWORD = process.env.DEMO_USER_PASSWORD || 'UserDemo123!'
const DEMO_ADMIN_EMAIL = 'admin@example.com'
const DEMO_ADMIN_PASSWORD = process.env.DEMO_ADMIN_PASSWORD || 'AdminDemo123!'

const PUBLIC_DIR = path.resolve('frontend/public/screenshots')
const DOCS_DIR = path.resolve('docs/screenshots')

mkdirSync(PUBLIC_DIR, { recursive: true })
mkdirSync(DOCS_DIR, { recursive: true })

async function login(page, email, password) {
  await page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle' })
  await page.getByLabel(/email/i).fill(email)
  await page.getByLabel(/password/i).fill(password)
  await page.getByRole('button', { name: /sign in/i }).click()
  await page.waitForURL('**/events')
  await page.waitForLoadState('networkidle')
}

async function logout(page) {
  await page.getByRole('button', { name: /logout/i }).click()
  await page.waitForURL('**/login')
}

function saveShot(fileName) {
  const src = path.join(PUBLIC_DIR, fileName)
  const dest = path.join(DOCS_DIR, fileName)
  // Downscale slightly if > 400 KB using macOS sips or copy directly
  const size = statSync(src).size
  if (size > 380 * 1024) {
    try {
      execFileSync('sips', ['--resampleWidth', '1100', src], { stdio: 'ignore' })
    } catch {
      // Ignore if sips is unavailable
    }
  }
  copyFileSync(src, dest)
  const finalSize = statSync(src).size
  console.log(`${fileName}: ${(finalSize / 1024).toFixed(1)} KB`)
}

async function main() {
  const browser = await chromium.launch()

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    })
    const page = await context.newPage()

    // 06-login.png
    await page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle' })
    await page.screenshot({ path: path.join(PUBLIC_DIR, '06-login.png') })
    saveShot('06-login.png')

    // Login as demo user
    await login(page, DEMO_USER_EMAIL, DEMO_USER_PASSWORD)
    await page.waitForSelector('article')

    // 01-events-dashboard.png
    await page.screenshot({ path: path.join(PUBLIC_DIR, '01-events-dashboard.png') })
    saveShot('01-events-dashboard.png')

    // 02-filters-in-use.png
    await page.getByLabel(/category/i).selectOption('concert')
    await page.getByRole('button', { name: /apply/i }).click()
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: path.join(PUBLIC_DIR, '02-filters-in-use.png') })
    saveShot('02-filters-in-use.png')

    // Reset filters and open booking modal with 2 tickets
    await page.getByRole('button', { name: /reset/i }).click()
    await page.waitForLoadState('networkidle')
    await page.getByRole('button', { name: /^book$/i }).first().click()
    await page.getByRole('button', { name: /increase tickets/i }).click()

    // 03-booking-modal.png
    await page.screenshot({ path: path.join(PUBLIC_DIR, '03-booking-modal.png') })
    saveShot('03-booking-modal.png')

    // Confirm first booking (2 tickets), then create a second booking and cancel one
    await page.getByRole('button', { name: /confirm booking/i }).click()
    await page.waitForSelector('[role="status"]')
    await page.getByRole('button', { name: /^book$/i }).nth(1).click()
    await page.getByRole('button', { name: /confirm booking/i }).click()
    await page.waitForSelector('[role="status"]')

    await page.getByRole('link', { name: /my bookings/i }).click()
    await page.waitForURL('**/my-bookings')
    await page.waitForSelector('article')

    // Cancel the first booking so we have both confirmed and cancelled
    await page.getByRole('button', { name: /cancel booking/i }).first().click()
    await page.getByRole('button', { name: /confirm cancel/i }).click()
    await page.waitForSelector('[role="status"]')

    // 04-my-bookings.png
    await page.screenshot({ path: path.join(PUBLIC_DIR, '04-my-bookings.png') })
    saveShot('04-my-bookings.png')

    // Logout and login as admin
    await logout(page)
    await login(page, DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD)
    await page.getByRole('link', { name: /^admin$/i }).click()
    await page.waitForURL('**/admin')
    await page.waitForSelector('table')

    // 05-admin-events.png
    await page.screenshot({ path: path.join(PUBLIC_DIR, '05-admin-events.png') })
    saveShot('05-admin-events.png')

    await context.close()

    // 07-events-mobile.png
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    })
    const mobilePage = await mobileContext.newPage()
    await login(mobilePage, DEMO_USER_EMAIL, DEMO_USER_PASSWORD)
    await mobilePage.waitForSelector('article')
    await mobilePage.screenshot({ path: path.join(PUBLIC_DIR, '07-events-mobile.png') })
    saveShot('07-events-mobile.png')
    await mobileContext.close()
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
