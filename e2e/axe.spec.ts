import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { siteRoutes } from '../src/data/routes';

const reportDir = 'docs/checks';

test.describe.configure({ mode: 'serial' });

test('11 个路由的 axe 扫描：serious 与 critical 问题数为 0', async ({ page }) => {
  await mkdir(reportDir, { recursive: true });

  const summary: Array<{
    route: string;
    label: string;
    violations: number;
    serious: number;
    critical: number;
    moderate: number;
    minor: number;
    ruleIds: string[];
  }> = [];

  for (const route of siteRoutes) {
    await page.goto(route.path);
    await page.waitForLoadState('networkidle');

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();

    const counts = { serious: 0, critical: 0, moderate: 0, minor: 0 };
    const ruleIds: string[] = [];

    for (const violation of results.violations) {
      counts[violation.impact ?? 'minor'] += violation.nodes.length;
      ruleIds.push(violation.id);
    }

    summary.push({
      route: route.path,
      label: route.label,
      violations: results.violations.length,
      serious: counts.serious,
      critical: counts.critical,
      moderate: counts.moderate,
      minor: counts.minor,
      ruleIds,
    });

    expect(
      results.violations.filter((violation) => violation.impact === 'serious' || violation.impact === 'critical'),
      `${route.path} 存在 serious/critical 违规: ${JSON.stringify(
        results.violations.map((violation) => ({ id: violation.id, impact: violation.impact })),
      )}`,
    ).toEqual([]);
  }

  await writeFile(
    `${reportDir}/axe-report.json`,
    JSON.stringify(
      {
        generatedBy: '@axe-core/playwright (axe-core local, no remote service)',
        standard: 'WCAG 2.1 AA (wcag2a, wcag2aa, wcag21a, wcag21aa) plus best-practice rules',
        routesScanned: siteRoutes.length,
        totalSerious: summary.reduce((sum, item) => sum + item.serious, 0),
        totalCritical: summary.reduce((sum, item) => sum + item.critical, 0),
        routes: summary,
      },
      null,
      2,
    ) + '\n',
    'utf8',
  );

  const totalSerious = summary.reduce((sum, item) => sum + item.serious, 0);
  const totalCritical = summary.reduce((sum, item) => sum + item.critical, 0);

  expect(totalSerious).toBe(0);
  expect(totalCritical).toBe(0);
});

test('反向对照：注入缺少替代文本的图片后 axe 扫描会失败', async ({ page }) => {
  await page.goto('/spaces');
  await page.waitForLoadState('networkidle');

  const before = await new AxeBuilder({ page }).analyze();
  expect(
    before.violations.filter((violation) => violation.impact === 'critical' || violation.impact === 'serious'),
  ).toHaveLength(0);

  await page.evaluate(() => {
    const image = document.createElement('img');
    image.src = '/img/venue-hall.svg';
    image.removeAttribute('alt');
    document.querySelector('main')?.prepend(image);
  });

  const after = await new AxeBuilder({ page }).analyze();
  const imageRule = after.violations.find((violation) => violation.id === 'image-alt');

  expect(imageRule).toBeDefined();
  expect(['critical', 'serious']).toContain(imageRule?.impact);

  await writeFile(
    `${reportDir}/axe-negative-control.json`,
    JSON.stringify(
      {
        scenario: '注入缺少 alt 属性的 img 元素后重新扫描',
        baselineViolations: before.violations.length,
        injectedViolations: after.violations.length,
        injectedRuleId: imageRule?.id,
        injectedImpact: imageRule?.impact,
        injectedNodes: imageRule?.nodes.length,
      },
      null,
      2,
    ) + '\n',
    'utf8',
  );
});
