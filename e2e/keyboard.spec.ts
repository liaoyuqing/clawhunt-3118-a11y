import { expect, test } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const evidenceDir = 'docs/evidence';

type WalkStep = { step: number; action: string; focus: string; result: string };

test.describe.configure({ mode: 'serial' });

test('首次按 Tab 出现「跳到主要内容」链接，11 个路由全部命中', async ({ page }) => {
  await mkdir(evidenceDir, { recursive: true });

  const routes = [
    '/',
    '/spaces',
    '/membership',
    '/events',
    '/resources',
    '/news',
    '/booking',
    '/apply',
    '/faq',
    '/contact',
    '/accessibility',
  ];

  const walk: WalkStep[] = [];

  for (const route of routes) {
    await page.goto(route);
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => {
      (document.activeElement as HTMLElement | null)?.blur();
    });

    await page.keyboard.press('Tab');
    const state = await page.evaluate(() => {
      const active = document.activeElement as HTMLElement | null;
      if (!active) {
        return null;
      }
      const style = window.getComputedStyle(active);
      const rect = active.getBoundingClientRect();
      return {
        text: (active.textContent ?? '').trim(),
        href: active.getAttribute('href'),
        visible: rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none',
        transform: style.transform,
        outlineWidth: style.outlineWidth,
      };
    });

    expect(state, `${route} 首次 Tab 未命中任何元素`).not.toBeNull();
    expect(state?.text, `${route} 首次 Tab 焦点不是跳转链接`).toBe('跳到主要内容');
    expect(state?.href).toBe('#main-content');
    expect(state?.visible, `${route} 跳转链接不可见`).toBe(true);

    walk.push({
      step: walk.length + 1,
      action: `打开 ${route} 后按 1 次 Tab`,
      focus: 'a.skip-link「跳到主要内容」',
      result: `可见且 href=${state?.href}`,
    });
  }

  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('Tab');
  await page.screenshot({ path: `${evidenceDir}/ac4-skip-link-first-tab.png`, fullPage: false });

  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => document.activeElement?.id ?? '')).toBe('main-content');
  await page.screenshot({ path: `${evidenceDir}/ac4-skip-link-after-enter.png`, fullPage: false });

  await writeFile(
    'docs/checks/keyboard-skip-link.log',
    walk
      .map((item) => `${item.step}. ${item.action} → 焦点：${item.focus}；实测：${item.result}`)
      .join('\n') + '\n',
    'utf8',
  );
});
