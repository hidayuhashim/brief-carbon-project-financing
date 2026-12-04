import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

// QA only: this uses Chromium's real pagination/PDF pipeline, not an app export.
// A headed browser print-preview observation is a separate acceptance check.
const output = process.env.PRINT_OUTPUT_DIR || await mkdtemp(join(tmpdir(), 'diagnostic-print-'));
await mkdir(output, { recursive: true });
const runtime = process.env.BROWSER_RUNTIME_MODULE
  ? (await import(process.env.BROWSER_RUNTIME_MODULE)).default : undefined;
const options = runtime ? { executablePath: await runtime.executablePath(), args: runtime.args }
  : process.env.BROWSER_EXECUTABLE_PATH ? { executablePath: process.env.BROWSER_EXECUTABLE_PATH } : {};
const server = await createServer({ server: { host: '127.0.0.1', port: 4189, strictPort: true } });
let browser;
const compact = text => text.replace(/\s/g, '');
try {
  await server.listen();
  browser = await chromium.launch({ ...options, headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('dialog', dialog => dialog.accept());
  const button = name => page.getByRole('button', { name, exact: true });
  const next = async (count = 1) => { for (let i = 0; i < count; i++) await button('Continue →').click(); };
  const generate = () => button('Generate diagnostic summary →').click();
  async function pdf(name) {
    const path = join(output, name + '.pdf');
    await page.pdf({ path, format: 'A4', preferCSSPageSize: true, printBackground: true });
    const text = execFileSync('pdftotext', [path, '-'], { encoding: 'utf8' });
    const pages = Number(execFileSync('pdfinfo', [path], { encoding: 'utf8' }).match(/^Pages:\s+(\d+)/m)[1]);
    console.log(JSON.stringify({ name, pages, browser: await browser.version() }));
    return { text, pages };
  }
  async function notice(name, expected = 'No current diagnostic summary') {
    const result = await pdf(name);
    assert.equal(compact(result.text), compact(expected), name + ': no case, form, error, header or footer content');
    assert.equal(result.pages, 1);
  }
  async function failNextGeneration() {
    // Synthetic failure at the existing generation boundary; no production hook.
    await page.evaluate(() => {
      const original = Date.prototype.toISOString;
      Date.prototype.toISOString = function () {
        Date.prototype.toISOString = original;
        throw new Error('Synthetic QA generation failure');
      };
    });
    await generate();
    assert.match(await page.getByRole('alert').innerText(), /couldn’t generate/);
  }
  await page.goto('http://127.0.0.1:4189/');
  await notice('start');
  assert.equal(await button('Print / Save PDF').count(), 0);
  await button('Start an assessment →').click();
  await page.getByLabel('Case reference (required)').fill('PRIVATE-DRAFT-SENTINEL');
  await notice('incomplete');
  await button('Load fictional example').click();
  await next(5);
  await notice('ungenerated-review');
  await failNextGeneration();
  await notice('failed-initial-generation');
  await button('Retry generation').click();
  assert.equal(await button('Print / Save PDF').isEnabled(), true);
  const date = await page.locator('time').getAttribute('datetime');
  await page.getByLabel('Proposed next action — for review', { exact: true }).first().fill('X'.repeat(2001));
  assert.equal(await button('Print / Save PDF').isDisabled(), true);
  await notice('invalid-action', 'No current printable diagnostic summary. Correct the proposed action or responsible party fields before printing.');
  await page.getByLabel('Proposed next action — for review', { exact: true }).first().fill('Valid retained proposal');
  await page.getByLabel('Proposed responsible party', { exact: true }).first().fill('X'.repeat(201));
  await notice('invalid-party', 'No current printable diagnostic summary. Correct the proposed action or responsible party fields before printing.');
  await page.getByLabel('Proposed responsible party', { exact: true }).first().fill('Proposed stakeholder');
  await button('← Edit answers').click();
  await notice('editing-unchanged');
  await failNextGeneration();
  await notice('failed-unchanged-review');
  await button('View previous summary').click();
  assert.equal(await page.locator('time').getAttribute('datetime'), date);
  assert.equal(await button('Print / Save PDF').isEnabled(), true);
  const prior = await pdf('current-prior-after-failure');
  assert(prior.text.includes('DEMO-001') && prior.text.includes('Valid retained proposal'));
  assert(!prior.text.includes('couldn’t generate'));
  await button('← Edit answers').click();
  await button('Edit project profile').click();
  await page.getByLabel('Case reference (required)').fill('PRIVATE-CHANGED-DRAFT');
  await next(5);
  await failNextGeneration();
  await button('View previous summary').click();
  assert.equal(await button('Print / Save PDF').isDisabled(), true);
  await notice('stale-prior-after-failure');
  await page.getByLabel('Proposed next action — for review', { exact: true }).first().fill('X'.repeat(2001));
  await notice('stale-and-invalid');

  // Pointer-driven synthetic fixture at exact approved limits, never real case data.
  await button('Load fictional example').click();
  const fixture = (label, length, unbroken = false) => {
    const prefix = label + '_BEGIN ';
    const suffix = ' ' + label + '_END';
    return prefix + (unbroken ? 'Z' : 'fictional evidence ').repeat(length).slice(0, length - prefix.length - suffix.length) + suffix;
  };
  const reference = 'R'.repeat(100), location = 'L'.repeat(200), obstacle = fixture('OBSTACLE', 2000);
  await page.getByLabel('Case reference (required)').fill(reference);
  await page.getByLabel('State or location (required)').fill(location);
  await page.getByLabel('Reported financing obstacle (optional)').fill(obstacle);
  await next();
  const ids = [['PR-01','PR-02','PR-03','PR-04','PR-05'], ['RC-01','RC-02','RC-03'], ['RA-01','RA-02'], ['FS-01','FS-02','FS-03','FS-04']];
  const notes = new Map();
  const reason = fixture('APPLICABILITY', 1000);
  for (const group of ids) {
    for (const id of group) {
      const note = fixture(id.replace('-', '') + '_NOTE', 4000, id === 'PR-01');
      notes.set(id, note);
      await page.locator(`[id="${id}-note"]`).fill(note);
      if (id === 'PR-02') {
        await page.locator(`input[name="${id}"]`).nth(4).check();
        await page.locator(`[id="${id}-reason"]`).fill(reason);
      }
    }
    await next();
  }
  await generate();
  const proposals = [];
  const actions = page.getByLabel('Proposed next action — for review', { exact: true });
  const parties = page.getByLabel('Proposed responsible party', { exact: true });
  for (let i = 0; i < await actions.count(); i++) {
    const action = fixture(`ACTION${i}`, 2000), party = fixture(`PARTY${i}`, 200);
    proposals.push(action, party);
    await actions.nth(i).fill(action);await parties.nth(i).fill(party);
  }
  await button('← Edit answers').click();
  await button('Edit answer').first().click();
  const changed = notes.get('PR-01').replace('_BEGIN', '_ALTER');
  notes.set('PR-01', changed);
  await page.locator('[id="PR-01-note"]').fill(changed);
  await next(4);await generate();
  assert.equal(await button('Reviewed against current evidence').count(), 1);
  assert.equal(await button('Print / Save PDF').isEnabled(), true);
  const expected = [reference, location, obstacle, reason, ...notes.values(), ...proposals];
  const record = await page.locator('.answer-record').innerText();
  const time = await page.locator('time').innerText();
  const result = await pdf('long-current-summary');
  assert(result.pages > 2, 'multipage fixture');
  for (const text of expected) assert(compact(result.text).includes(compact(text)), 'Missing or truncated fixture: ' + text.slice(0, 30));
  assert(compact(result.text).includes(compact(record)), 'Complete ordered 14-answer record');
  assert(compact(result.text).includes(compact(time)), 'generation date');
  for (const text of ['Fictional example','Review after evidence change','Questionnaire pilot-draft-2','Rules pilot-draft-2','This diagnostic organises reported financing gaps for discussion.','Findings require stakeholder validation.','Incomplete element','Potential gap','Missing information']) {
    assert(compact(result.text).toLowerCase().includes(compact(text).toLowerCase()), text);
  }
  for (const text of ['Continue →','Edit answers','Load fictional example','Clear assessment','Session only.','characters','Print / Save PDF','Reviewed against current evidence']) {
    assert(!result.text.includes(text), 'Editing/navigation leaked into print: ' + text);
  }
  console.log(`Print PDF/content checks PASS; output: ${output}`);
} finally {
  await browser?.close();await server.close();
}
