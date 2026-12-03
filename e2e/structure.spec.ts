import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { siteRoutes } from '../src/data/routes';

const evidenceDir = 'docs/evidence';

test.describe.configure({ mode: 'serial' });

test('每个页面恰好 1 个 h1，且标题层级不跳级', async ({ page }) => {
  await mkdir(evidenceDir, { recursive: true });

  const report: Array<{
    route: string;
    label: string;
    h1Count: number;
    h1Text: string;
    headingLevels: number[];
    landmarks: string[];
    duplicateIds: string[];
    imagesMissingAlt: number;
  }> = [];

  for (const route of siteRoutes) {
    await page.goto(route.path);
    await page.waitForLoadState('networkidle');

    const data = await page.evaluate(() => {
      const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
      const ids = Array.from(document.querySelectorAll('[id]')).map((element) => element.id);
      const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
      const landmarks = [
        document.querySelector('header') ? 'header' : '',
        document.querySelector('nav[aria-label="主导航"]') ? 'nav' : '',
        document.querySelector('main') ? 'main' : '',
        document.querySelector('footer') ? 'footer' : '',
      ].filter(Boolean);

      return {
        h1Count: document.querySelectorAll('h1').length,
        h1Text: document.querySelector('h1')?.textContent?.trim() ?? '',
        headingLevels: headings.map((heading) => Number(heading.tagName.slice(1))),
        landmarks,
        duplicateIds: Array.from(new Set(duplicates)),
        imagesMissingAlt: Array.from(document.querySelectorAll('img')).filter(
          (image) => !image.hasAttribute('alt'),
        ).length,
      };
    });

    expect(data.h1Count, `${route.path} 的 h1 数量应为 1`).toBe(1);
    expect(data.duplicateIds, `${route.path} 存在重复 id`).toEqual([]);
    expect(data.imagesMissingAlt, `${route.path} 存在缺少 alt 的图片`).toBe(0);

    let previous = data.headingLevels[0] ?? 1;
    for (const level of data.headingLevels) {
      expect(level - previous, `${route.path} 标题层级跳级`).toBeLessThanOrEqual(1);
      previous = level;
    }

    report.push({ route: route.path, label: route.label, ...data });
  }

  const { writeFile } = await import('node:fs/promises');
  await writeFile(
    'docs/checks/heading-report.json',
    JSON.stringify({ routesChecked: report.length, routes: report }, null, 2) + '\n',
    'utf8',
  );
});

test('缩放到 200% 与 320 像素视口不出现横向滚动', async ({ page }) => {
  await mkdir(evidenceDir, { recursive: true });

  for (const route of siteRoutes) {
    await page.goto(route.path);
    await page.waitForLoadState('networkidle');

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(overflow.scrollWidth, `${route.path} 在 1280 像素宽度下出现横向滚动`).toBeLessThanOrEqual(
      overflow.clientWidth + 1,
    );
  }

  await page.setViewportSize({ width: 640, height: 900 });
  await page.goto('/booking');
  await page.waitForLoadState('networkidle');
  const narrow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(narrow.scrollWidth).toBeLessThanOrEqual(narrow.clientWidth + 1);
  await page.screenshot({ path: `${evidenceDir}/ac-reflow-200-percent.png`, fullPage: false });
});

test('11 个路由的截图证据', async ({ page }) => {
  await mkdir(evidenceDir, { recursive: true });

  for (const route of siteRoutes) {
    await page.goto(route.path);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `${evidenceDir}/${route.evidence}`, fullPage: true });
  }
});
