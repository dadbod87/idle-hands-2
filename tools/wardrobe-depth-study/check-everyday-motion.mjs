import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';

const study = process.argv[2] ?? 'http://127.0.0.1:4253/tools/wardrobe-depth-study/movement.html';
const output = process.env.IH2_MOTION_ARTIFACTS;

for (const engine of [chromium, webkit]) {
  const touch = engine === webkit;
  const browser = await engine.launch(touch ? {} : { channel: 'chrome' });
  try {
    const viewport = touch ? { width: 320, height: 568 } : { width: 1200, height: 860 };
    const page = await browser.newPage({ viewport, hasTouch: touch });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(study);
    if (touch) await page.evaluate(() => document.documentElement.style.fontSize = '200%');
    const actor = page.getByRole('img');
    await page.getByRole('img', { name: 'Aster in Market shirt and Work trousers' }).waitFor();
    await page.getByLabel('Resident').selectOption('bea');
    await page.getByRole('img', { name: 'Bea in Market shirt and Work trousers' }).waitFor();
    await page.getByLabel('Facing').selectOption('2');
    const walk = page.getByRole('button', { name: 'Try walking' });
    if (touch) await walk.tap();
    else {
      await walk.focus();
      await page.keyboard.press('Enter');
    }
    await page.waitForFunction(() => Number(document.querySelector('#actor').dataset.frame) > 14);
    await page.getByText('Walk complete.').waitFor();
    assert.equal(await actor.getAttribute('data-frame'), '14');
    await page.getByLabel('Facing').selectOption('0');
    await page.waitForFunction(() => document.querySelector('#actor').dataset.frame === '0');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (output) await page.screenshot({ path: output + '/' + engine.name() + '-outfit.png', fullPage: true });
    const shirt = page.getByRole('checkbox', { name: 'Market shirt', exact: true });
    if (touch) await shirt.tap();
    else {
      await shirt.focus();
      await page.keyboard.press('Space');
    }
    await page.getByRole('img', { name: 'Bea in Work trousers', exact: true }).waitFor();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await walk.click();
    await page.getByText('Still pose shown for reduced motion.').waitFor();

    const checks = await page.evaluate(async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1792;
      canvas.height = 80;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      async function pixels(src) {
        const image = new Image();
        image.src = src;
        await image.decode();
        ctx.clearRect(0, 0, 1792, 80);
        ctx.drawImage(image, 0, 0);
        return ctx.getImageData(0, 0, 1792, 80).data;
      }

      let poses = 0;
      for (const resident of ['aster', 'bea', 'casey', 'devon']) {
        const baseline = await pixels('/art/variety/resident-' + resident + '.svg');
        for (const kind of ['both', 'market', 'work']) {
          const changed = await pixels('./generated/' + resident + '-' + kind + '.svg');
          for (let frame = 0; frame < 28; frame++) {
            let painted = 0;
            for (let y = 0; y < 80; y++) {
              for (let x = frame * 64; x < (frame + 1) * 64; x++) {
                const pixel = (y * 1792 + x) * 4;
                const differs = baseline.subarray(pixel, pixel + 4).some((value, i) => value !== changed[pixel + i]);
                if (!differs) continue;
                if (y < 31 || y >= 72) throw Error(resident + ' ' + kind + ' changed head or foot pixels in pose ' + frame);
                painted++;
              }
            }
            if (painted < 10) throw Error(resident + ' ' + kind + ' is not visible in pose ' + frame);
            poses++;
          }
        }
      }
      return poses;
    });
    assert.equal(checks, 336);
    assert.deepEqual(errors, []);
    console.log(engine.name() + ': 336 moving outfit comparisons, stable face and foot pixels, and fitting controls passed.');
  } finally {
    await browser.close();
  }
}
