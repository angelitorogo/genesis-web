import { expect, test } from '@playwright/test';

// UI.1: exercise the actual globally loaded Angular stylesheet, without
// generating a universe or opening a WebGL scene just to test native scrollbars.
const viewports = [
  { name: 'escritorio', width: 1440, height: 900 },
  { name: 'tableta', width: 768, height: 1024 },
  { name: 'móvil', width: 390, height: 844 },
  { name: 'móvil estrecho', width: 320, height: 700 },
];

for (const { name, width, height } of viewports) {
  test(`UI.1 · barras globales en ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.getByTestId('home-page')).toBeVisible();

    // Real native scroll containers mounted inside the app, with both axes,
    // nested scrolling and a textarea. Include the formerly local style names.
    await page.evaluate(() => {
      const fixture = document.createElement('div');
      fixture.id = 'scrollbar-ui1-test';
      fixture.style.cssText = 'position:fixed;inset:0 auto auto 0;z-index:99999;background:#091521';
      const makeBox = (className = '') => {
        const box = document.createElement('div');
        box.className = className;
        box.dataset['scrollbarUi1'] = '';
        box.style.cssText = 'width:240px;height:120px;overflow:auto;scroll-behavior:auto;';
        const content = document.createElement('div');
        content.style.cssText = 'width:480px;height:600px;';
        box.append(content);
        return box;
      };
      const outer = makeBox();
      outer.firstElementChild!.append(makeBox('scientific-preview__colony-scroll'));
      const text = document.createElement('textarea');
      text.dataset['scrollbarUi1'] = '';
      text.style.cssText = 'width:240px;height:120px;overflow:auto;';
      text.value = 'Texto de prueba\n'.repeat(30);
      fixture.append(outer, text, makeBox('history__viewport'), makeBox('minor-body-detail__section-nav'));
      document.body.append(fixture);
    });

    const styles = await page.evaluate(() => {
      const elements = [document.documentElement, ...document.querySelectorAll('[data-scrollbar-ui1]')];
      return elements.map(element => {
        const bar = getComputedStyle(element, '::-webkit-scrollbar');
        const thumb = getComputedStyle(element, '::-webkit-scrollbar-thumb');
        return {
          width: bar.width,
          height: bar.height,
          thumb: thumb.backgroundColor,
          track: getComputedStyle(element, '::-webkit-scrollbar-track').backgroundColor,
          corner: getComputedStyle(element, '::-webkit-scrollbar-corner').backgroundColor,
          border: thumb.borderTopWidth,
          radius: thumb.borderTopLeftRadius,
          standard: getComputedStyle(element).scrollbarColor,
        };
      });
    });
    expect(styles).toHaveLength(6);
    for (const style of styles) {
      expect(style).toEqual({
        width: '8px', height: '8px', thumb: 'rgb(65, 108, 129)',
        track: 'rgb(10, 23, 34)', corner: 'rgb(10, 23, 34)',
        border: '2px', radius: '8px', standard: 'auto',
      });
    }

    const scrolling = await page.locator('#scrollbar-ui1-test > div').first().evaluate(element => {
      element.scrollLeft = 40;
      element.scrollTop = 70;
      return [element.scrollLeft, element.scrollTop];
    });
    expect(scrolling).toEqual([40, 70]);

    await page.emulateMedia({ forcedColors: 'active' });
    const native = await page.evaluate(() =>
      [document.documentElement, ...document.querySelectorAll('[data-scrollbar-ui1]')].every(element => {
        const style = getComputedStyle(element);
        return style.scrollbarWidth === 'auto' && style.scrollbarColor === 'auto'
          && getComputedStyle(element, '::-webkit-scrollbar').width !== '8px';
      }),
    );
    expect(native).toBe(true);
  });
}
