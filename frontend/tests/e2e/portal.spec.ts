import {test, expect} from '@playwright/test';

const open = async (page, route = 'home', scenario = '') => {
  await page.goto('/tests/e2e/harness.html' + (scenario ? '?scenario=' + scenario : '') + '#/' + route);
};

test('home renders navigation and sections', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await open(page);
  await expect(page.getByText('Discover Government Schemes', {exact: false}).first()).toBeVisible();
  await expect(page.locator('a[href="#/explore"]').first()).toBeVisible();
  await expect(page.getByText('Browse by category', {exact: false}).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('scheme list, detail and pagination', async ({page}) => {
  await open(page, 'explore');
  await expect(page.locator('.scheme-card')).toHaveCount(12);
  await page.locator('.scheme-card').first().getByText('View Details', {exact: false}).click();
  await expect(page.getByRole('heading', {name: 'Sample Education Scheme'})).toBeVisible();
  await page.goBack();
  await page.locator('[data-action="page"][data-page="2"]').click();
  await expect(page.locator('.scheme-card')).toHaveCount(2);
});

test('search and state filters show matching and empty results', async ({page}) => {
  await open(page, 'explore');
  await page.locator('#filters input[name="q"]').fill('Education');
  await page.locator('#filters button').click();
  await expect(page.locator('.scheme-card')).toHaveCount(1);
  await page.locator('#filters input[name="q"]').fill('no-such-scheme');
  await page.locator('#filters button').click();
  await expect(page.locator('.scheme-card')).toHaveCount(0);
  await expect(page.locator('#results .empty')).toBeVisible();
  await page.locator('#filters input[name="q"]').fill('');
  await page.locator('#filters select[name="state"]').selectOption('Telangana');
  await page.locator('#filters button').click();
  await expect(page.locator('.scheme-card')).toHaveCount(7);
});

test('eligibility finder displays an indicative result', async ({page}) => {
  await open(page, 'eligibility');
  await page.locator('#finder-form select[name="state"]').selectOption('Andhra Pradesh');
  await page.locator('#finder-form input[name="age"]').fill('65');
  await page.locator('#finder-form button').click();
  await expect(page.locator('.result-card')).toHaveCount(1);
  await expect(page.getByText('More Information Required', {exact: false}).first()).toBeVisible();
});

test('dashboard metrics link to scheme browsing', async ({page}) => {
  await open(page, 'dashboard');
  await expect(page.locator('.citizen-stats .card').first()).toContainText('14');
  await page.locator('.citizen-stats .card').first().locator('a').click();
  await expect(page.locator('.scheme-card')).toHaveCount(12);
});

test('specific scheme eligibility shows the result', async ({page}) => {
  await open(page, 'eligibility?mode=scheme&id=1');
  await expect(page.locator('#scheme-select')).toHaveValue('1');
  await page.locator('#elig-form button').click();
  await expect(page.locator('#elig-result')).toContainText('More Information Required');
});

test('contact validation and successful mocked submission', async ({page}) => {
  await open(page, 'contact');
  const form = page.locator('#contact-form');
  await form.locator('button[type="submit"]').click();
  await expect(form.locator(':invalid').first()).toBeVisible();
  await form.locator('[name="name"]').fill('Test Visitor');
  await form.locator('[name="email"]').fill('invalid');
  expect(await form.locator('[name="email"]').evaluate((e: HTMLInputElement) => e.validity.typeMismatch)).toBe(true);
  await form.locator('[name="email"]').fill('visitor@example.org');
  await form.locator('[name="subject"]').selectOption('General enquiry');
  await form.locator('[name="message"]').fill('A local test message.');
  await form.locator('button[type="submit"]').click();
  await expect(page.locator('#contact-result')).toHaveText('Your message was sent successfully.');
});

test('contact and startup failures are visible', async ({page}) => {
  await open(page, 'contact', 'contact-error');
  const form = page.locator('#contact-form');
  await form.locator('[name="name"]').fill('Test Visitor');
  await form.locator('[name="email"]').fill('visitor@example.org');
  await form.locator('[name="subject"]').selectOption('General enquiry');
  await form.locator('[name="message"]').fill('A local test message.');
  await form.locator('button[type="submit"]').click();
  await expect(page.locator('#contact-result')).toContainText('Contact service unavailable');
  await open(page, 'home', 'unavailable');
  await expect(page.getByText('Unable to connect to the scheme database.', {exact: false})).toBeVisible();
});

test('scheme service failures and invalid responses are displayed', async ({page}) => {
  await open(page, 'explore', 'scheme-error');
  await expect(page.locator('#results .notice')).toContainText('Scheme service unavailable');
  await open(page, 'explore', 'invalid-list');
  await expect(page.locator('#results .notice')).toBeVisible();
});

for (const [width, height] of [[1920, 1080], [1366, 768], [768, 1024], [390, 844], [360, 800]]) {
  test(`layout at ${width}x${height}`, async ({page}) => {
    await page.setViewportSize({width, height});
    await open(page, 'contact');
    await expect(page.locator('#contact-form')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.locator('#contact-form button[type="submit"]')).toBeVisible();
  });
}
