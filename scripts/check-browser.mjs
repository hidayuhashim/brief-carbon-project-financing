import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';

// Optional external Chromium runtime for environments without a bundled browser.
const runtime = process.env.BROWSER_RUNTIME_MODULE
  ? (await import(process.env.BROWSER_RUNTIME_MODULE)).default : undefined;
const browserOptions = runtime
  ? { executablePath: await runtime.executablePath(), args: runtime.args }
  : process.env.BROWSER_EXECUTABLE_PATH
    ? { executablePath: process.env.BROWSER_EXECUTABLE_PATH } : {};
const server = await createServer({ server: { host: '127.0.0.1', port: 4188, strictPort: true } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ ...browserOptions, headless: true });
  console.log(`Chromium ${await browser.version()}`);
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const failures = [];
    page.on('pageerror', error => failures.push(error.message));
    const button = name => page.getByRole('button', { name, exact: true });
    const focused = locator => locator.evaluate(el => el === document.activeElement);
    async function tabTo(locator) {
      for (let i = 0; i < 180; i++) {
        if (await focused(locator)) return;
        await page.keyboard.press('Tab');
      }
      throw new Error(`Not reachable by Tab: ${locator}`);
    }
    async function activate(locator, key = 'Enter') {
      await tabTo(locator);
      await page.keyboard.press(key);
    }
    async function type(locator, text) {
      await tabTo(locator);
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.type(text);
    }
    async function screen(title) {
      assert.equal(await focused(page.getByRole('heading', { level: 1 })), true, `${title}: heading focus`);
      const dimensions = await page.evaluate(() => ({
        client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth,
        outside: [...document.querySelectorAll('button,input,select,textarea,summary')]
          .filter(el => el.getClientRects().length)
          .filter(el => { const rect = el.getBoundingClientRect(); return rect.left < -1 || rect.right > innerWidth + 1; })
          .map(el => el.id || el.textContent),
      }));
      assert.equal(dimensions.scroll, dimensions.client, `${title}: horizontal overflow`);
      assert.deepEqual(dimensions.outside, [], `${title}: controls outside viewport`);
      console.log(JSON.stringify({ width, screen: title, ...dimensions }));
      if (process.env.BROWSER_SCREENSHOT_DIR && title === 'Readiness') {
        await page.screenshot({ path: `${process.env.BROWSER_SCREENSHOT_DIR}/ticket08-${width}-readiness.png` });
      }
    }
    const next = () => activate(button('Continue →'));
    await page.goto('http://127.0.0.1:4188/');
    await screen('Start');
    assert.match(await page.locator('.notice').innerText(), /Session only.*refreshed or closed/s);
    await activate(button('Start an assessment →'));
    await screen('Profile');
    assert.match(await page.locator('.notice').innerText(), /Session only/);
    await next();
    assert.equal(await focused(page.getByRole('alert')), true);
    for (const id of ['reference', 'type', 'location', 'stage']) {
      const input = page.locator(`#profile-${id}`);
      assert.equal(await input.getAttribute('aria-invalid'), 'true');
      assert.match(await input.getAttribute('aria-describedby'), new RegExp(`profile-${id}-error`));
    }
    await type(page.getByLabel('Case reference (required)'), 'X'.repeat(100));
    await tabTo(page.getByLabel('Project type (required)'));
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await type(page.getByLabel('State or location (required)'), 'L'.repeat(200));
    await tabTo(page.getByLabel('Development stage (required)'));
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await next();
    await screen('Readiness');
    if (width === 390) assert.equal(await page.locator('.progress span').first().evaluate(el => getComputedStyle(el).fontSize), '14px');
    await activate(page.locator('summary'), 'Space');
    assert.equal(await page.locator('details').getAttribute('open'), '');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('details').getAttribute('open'), null);
    await next();
    assert.equal(await focused(page.getByRole('alert')), true);
    assert.match(await page.locator('fieldset').first().getAttribute('aria-describedby'), /PR-01-error/);
    const values = [1, 4, 0, 3, 0, 3, 0, 0, 0, 0, 0, 0, 2, 0];
    let question = 0;
    for (const title of ['Readiness', 'Revenue', 'Risk', 'Financing']) {
      const groups = page.locator('fieldset');
      const count = await groups.count();
      for (let i = 0; i < count; i++, question++) {
        const radios = groups.nth(i).getByRole('radio');
        await tabTo(radios.first());
        await page.keyboard.press('Space');
        for (let j = 0; j < values[question]; j++) await page.keyboard.press('ArrowRight');
        assert.equal(await radios.nth(values[question]).isChecked(), true);
        if (question === 0) {
          await type(page.locator('#PR-01-note'), 'Keyboard evidence reference');
          await page.keyboard.press('Shift+Tab');
          assert.equal(await focused(radios.nth(1)), true);
        }
      }
      if (title === 'Readiness') {
        await next();
        assert.equal(await focused(page.getByRole('alert')), true);
        assert.equal(await page.locator('#PR-02-reason').getAttribute('aria-invalid'), 'true');
        assert.match(await page.locator('#PR-02-reason').getAttribute('aria-describedby'), /PR-02-reason-error/);
        await type(page.locator('#PR-02-reason'), 'Not relevant to this synthetic test case.');
      }
      await next();
      await screen({ Readiness: 'Revenue', Revenue: 'Risk', Risk: 'Financing', Financing: 'Review' }[title]);
    }
    assert.equal(question, 14);
    await activate(button('Generate diagnostic summary →'));
    await screen('Results');
    assert.equal(await page.locator('.answer-record section').count(), 14);
    const labels = await page.locator('.finding .eyebrow').allTextContents();
    for (const category of ['Incomplete element', 'Missing information', 'Potential gap — requires validation']) {
      assert(labels.some(label => label.toLowerCase() === category.toLowerCase()), category);
    }
    const action = page.getByLabel('Proposed next action — for review', { exact: true }).first();
    await type(action, 'Keyboard follow-up proposal');
    await activate(button('← Edit answers'));
    await screen('Edit review');
    await activate(button('Edit answer').first());
    await screen('Edit readiness');
    await type(page.locator('#PR-01-note'), 'Changed keyboard evidence');
    for (let i = 0; i < 4; i++) await next();
    await activate(button('Generate diagnostic summary →'));
    await screen('Regenerated results');
    assert.equal(await action.inputValue(), 'Keyboard follow-up proposal');
    const acknowledge = button('Reviewed against current evidence');
    assert.equal(await acknowledge.count(), 1);
    await activate(acknowledge);
    assert.equal(await focused(page.locator('.follow-up-review-status').first()), true);
    await page.keyboard.press('Tab');
    assert.equal(await focused(action), true);
    assert.equal(await acknowledge.count(), 0);
    assert.deepEqual(failures, []);
    console.log(`${width}px keyboard journey, errors, radio arrows, Shift+Tab, retained proposal and acknowledgement focus: PASS`);
    // Separate fixture check: pointer setup here is intentionally not part of the keyboard journey.
    page.on('dialog', dialog => dialog.accept());
    await button('Load fictional example').click();
    assert.equal(await page.getByText('Fictional example', { exact: true }).isVisible(), true);
    for (let i = 0; i < 5; i++) await button('Continue →').click();
    await button('Generate diagnostic summary →').click();
    assert.equal(await page.getByText('Fictional example', { exact: true }).isVisible(), true);
    if (process.env.BROWSER_SCREENSHOT_DIR) {
      await page.screenshot({ path: `${process.env.BROWSER_SCREENSHOT_DIR}/ticket08-${width}-results.png` });
    }
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
