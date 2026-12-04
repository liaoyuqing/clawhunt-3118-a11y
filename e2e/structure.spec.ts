import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { siteRoutes } from '../src/data/routes';

const evidenceDir = 'docs/evidence';
const reflowEvidenceDir = 'docs/evidence/reflow-200';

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

test('1280 像素视口（100% 缩放）下 11 个路由不出现横向滚动', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });

  for (const route of siteRoutes) {
    await page.goto(route.path);
    await page.waitForLoadState('networkidle');

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(overflow.clientWidth, `${route.path} 的布局视口宽度应为 1280 像素`).toBe(1280);
    expect(
      overflow.scrollWidth,
      `${route.path} 在 1280 像素宽度（100% 缩放）下出现横向滚动：scrollWidth=${overflow.scrollWidth} 大于 clientWidth=${overflow.clientWidth}`,
    ).toBeLessThanOrEqual(overflow.clientWidth + 1);
  }
});

test('640 像素视口（1280 的 200% 缩放）下 11 个路由不出现横向滚动且正文完整可见', async ({ page }) => {
  // 1280 CSS 像素宽的版式在浏览器缩放到 200% 后，布局视口只剩 640 CSS 像素。
  // 所以用 640x900 的视口逐路由复现 200% 缩放，并对无横向滚动与正文可见性分别断言。
  const viewport = { width: 640, height: 900 };
  await page.setViewportSize(viewport);
  await mkdir(reflowEvidenceDir, { recursive: true });
  const { writeFile } = await import('node:fs/promises');

  const rows: Array<{
    route: string;
    label: string;
    viewportWidth: number;
    scrollWidth: number;
    clientWidth: number;
    overflowPx: number;
    h1: { width: number; height: number; top: number; left: number; right: number; bottom: number };
    main: { width: number; height: number; top: number; left: number; right: number; bottom: number };
    mainTextLength: number;
    screenshot: string;
  }> = [];

  for (const route of siteRoutes) {
    await page.goto(route.path);
    await page.waitForLoadState('networkidle');

    const metrics = await page.evaluate(() => {
      const rectOf = (element: Element | null) => {
        if (!element) return null;
        const rect = element.getBoundingClientRect();
        return {
          width: rect.width,
          height: rect.height,
          top: rect.top,
          left: rect.left,
          right: rect.right,
          bottom: rect.bottom,
        };
      };
      const main = document.querySelector('main');
      return {
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        mainScrollWidth: main?.scrollWidth ?? 0,
        mainClientWidth: main?.clientWidth ?? 0,
        mainTextLength: main?.innerText.trim().length ?? 0,
        h1: rectOf(document.querySelector('h1')),
        main: rectOf(main),
      };
    });

    expect(metrics.clientWidth, `${route.path} 的布局视口宽度应为 640 像素`).toBe(640);

    const overflowPx = metrics.scrollWidth - metrics.clientWidth;
    expect(
      overflowPx,
      `${route.path} 在 640 像素宽度（1280 的 200% 缩放）下需要横向滚动：scrollWidth=${metrics.scrollWidth} 大于 clientWidth=${metrics.clientWidth}`,
    ).toBeLessThanOrEqual(1);
    expect(
      metrics.mainScrollWidth,
      `${route.path} 的主内容区在 640 像素宽度下内部横向溢出：main.scrollWidth=${metrics.mainScrollWidth} 大于 main.clientWidth=${metrics.mainClientWidth}`,
    ).toBeLessThanOrEqual(metrics.mainClientWidth + 1);

    const h1 = metrics.h1;
    const main = metrics.main;
    expect(h1, `${route.path} 在 640 像素宽度下没有渲染 h1`).not.toBeNull();
    expect(main, `${route.path} 在 640 像素宽度下没有渲染 main`).not.toBeNull();
    if (!h1 || !main) {
      throw new Error(`${route.path} 缺少 h1 或 main，无法断言正文可见性`);
    }

    // 正文在 200% 下完整可见：h1 与 main 的 boundingClientRect 宽高都大于 0，
    // 横向不越出 640 视口；h1 整体落在首屏内，main 作为整页正文容器允许纵向继续滚动，但起点必须在首屏内。
    expect(h1.width, `${route.path} 的 h1 宽度为 0，正文在 200% 缩放下丢失`).toBeGreaterThan(0);
    expect(h1.height, `${route.path} 的 h1 高度为 0，正文在 200% 缩放下丢失`).toBeGreaterThan(0);
    expect(h1.left, `${route.path} 的 h1 左边界越出 640 视口`).toBeGreaterThanOrEqual(-1);
    expect(h1.right, `${route.path} 的 h1 右边界越出 640 视口`).toBeLessThanOrEqual(metrics.clientWidth + 1);
    expect(h1.top, `${route.path} 的 h1 顶部越出首屏`).toBeGreaterThanOrEqual(-1);
    expect(h1.bottom, `${route.path} 的 h1 底部不在首屏内`).toBeLessThanOrEqual(metrics.viewportHeight + 1);

    expect(main.width, `${route.path} 的 main 宽度为 0，正文在 200% 缩放下丢失`).toBeGreaterThan(0);
    expect(main.height, `${route.path} 的 main 高度为 0，正文在 200% 缩放下丢失`).toBeGreaterThan(0);
    expect(main.left, `${route.path} 的 main 左边界越出 640 视口`).toBeGreaterThanOrEqual(-1);
    expect(main.right, `${route.path} 的 main 右边界越出 640 视口`).toBeLessThanOrEqual(metrics.clientWidth + 1);
    expect(main.top, `${route.path} 的 main 顶部越出首屏`).toBeGreaterThanOrEqual(-1);
    expect(main.top, `${route.path} 的 main 起点不在首屏内`).toBeLessThan(metrics.viewportHeight);
    expect(metrics.mainTextLength, `${route.path} 的主内容区在 640 像素宽度下没有可读文本`).toBeGreaterThan(50);

    const screenshot = `reflow-200-${route.evidence}`;
    await page.screenshot({ path: `${reflowEvidenceDir}/${screenshot}`, fullPage: true });

    rows.push({
      route: route.path,
      label: route.label,
      viewportWidth: metrics.viewportWidth,
      scrollWidth: metrics.scrollWidth,
      clientWidth: metrics.clientWidth,
      overflowPx,
      h1,
      main,
      mainTextLength: metrics.mainTextLength,
      screenshot: `${reflowEvidenceDir}/${screenshot}`,
    });
  }

  await writeFile(
    'docs/checks/reflow-report.json',
    JSON.stringify(
      {
        requirement: '页面缩放到 200% 时内容不丢失、不需横向滚动阅读正文',
        derivation: '1280 CSS 像素宽的版式在 200% 缩放下的布局视口宽度为 640 CSS 像素',
        viewport,
        routesChecked: rows.length,
        allNoHorizontalScroll: rows.every((row) => row.overflowPx <= 1),
        allContentVisible: rows.every(
          (row) => row.h1.width > 0 && row.h1.height > 0 && row.main.width > 0 && row.main.height > 0,
        ),
        maxOverflowPx: Math.max(...rows.map((row) => row.overflowPx)),
        routes: rows,
      },
      null,
      2,
    ) + '\n',
    'utf8',
  );
});

test('11 个路由的截图证据', async ({ page }) => {
  await mkdir(evidenceDir, { recursive: true });

  for (const route of siteRoutes) {
    await page.goto(route.path);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `${evidenceDir}/${route.evidence}`, fullPage: true });
  }
});
