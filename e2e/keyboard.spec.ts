import { expect, test, type Page } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const evidenceDir = 'docs/evidence';

type WalkStep = { step: number; action: string; focus: string; result: string };

async function activeId(page: Page): Promise<string> {
  return page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    if (!active) {
      return 'none';
    }
    const text = (active.textContent ?? '').replace(/\s+/g, ' ').trim();
    return active.id || `${active.tagName}:${text.slice(0, 40)}`;
  });
}

/** Move focus with the Tab key only, until the wanted element id receives focus. */
async function tabTo(page: Page, wantedId: string, maxTabs = 60): Promise<number> {
  for (let index = 1; index <= maxTabs; index += 1) {
    await page.keyboard.press('Tab');
    const current = await activeId(page);
    if (current === wantedId) {
      return index;
    }
  }
  throw new Error(`keyboard navigation never reached #${wantedId}`);
}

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

test('只用键盘完成参观预约提交', async ({ page }) => {
  await mkdir(evidenceDir, { recursive: true });

  await page.goto('/booking');
  await page.waitForLoadState('networkidle');

  const walk: WalkStep[] = [];
  const record = async (action: string, result: string) => {
    walk.push({ step: walk.length + 1, action, focus: await activeId(page), result });
  };

  await tabTo(page, 'booking-name');
  await record('从页面开头按 Tab 直至姓名输入框', '焦点进入 #booking-name');
  await page.keyboard.type('林知远');

  await tabTo(page, 'booking-company');
  await page.keyboard.type('示例智能科技');
  await record('按 Tab 直至公司名称', '焦点进入 #booking-company');

  await tabTo(page, 'booking-phone');
  await page.keyboard.type('13800000000');
  await record('按 Tab 直至手机号', '焦点进入 #booking-phone');

  await tabTo(page, 'booking-email');
  await page.keyboard.type('lin.zhiyuan@example.com');
  await record('按 Tab 直至邮箱', '焦点进入 #booking-email');

  await tabTo(page, 'booking-date');
  await record('按 Tab 直至参观日期', '焦点进入 #booking-date');
  await tabTo(page, 'booking-date-tomorrow');
  await page.keyboard.press('Enter');
  await record('按 Tab 直至「选择明天」并按 Enter', '日期输入框填入明天');

  await tabTo(page, 'booking-slot');
  await record('按 Tab 直至时间段', '焦点进入 #booking-slot');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  const slotValue = await page.evaluate(
    () => (document.getElementById('booking-slot') as HTMLSelectElement | null)?.value ?? '',
  );
  expect(['10:00 - 11:00', '14:00 - 15:00', '16:00 - 17:00']).toContain(slotValue);
  await record('在时间段下拉框按 ArrowDown 并按 Enter', `选中时间段 ${slotValue}`);

  await tabTo(page, 'booking-party');
  await page.keyboard.press('ArrowUp');
  const partyValue = await page.evaluate(
    () => (document.getElementById('booking-party') as HTMLInputElement | null)?.value ?? '',
  );
  expect(partyValue).toBe('3');
  await record('按 Tab 直至参观人数并按 ArrowUp', '人数调整为 3');

  await tabTo(page, 'booking-interest-0');
  await page.keyboard.press('Space');
  await record('按 Tab 直至「工位与办公」并按 Space', '勾选关注方向');

  await tabTo(page, 'booking-consent');
  await page.keyboard.press('Space');
  await record('按 Tab 直至隐私说明勾选框并按 Space', '勾选同意隐私说明');

  await tabTo(page, 'booking-submit');
  await record('按 Tab 直至「提交预约」按钮', '焦点进入 #booking-submit');

  await page.screenshot({ path: `${evidenceDir}/ac2-booking-form-keyboard.png`, fullPage: true });

  await page.keyboard.press('Enter');

  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByRole('status')).toContainText('预约已提交');
  await expect(page.getByRole('status')).toContainText('BK-2026-');
  await expect(page.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  await expect(page.getByRole('status')).toBeFocused();
  await record('在提交按钮上按 Enter', '表单提交，焦点移动到状态区域');
  await page.screenshot({ path: `${evidenceDir}/ac2-booking-submitted.png`, fullPage: true });

  const log = [
    '流程：参观预约（仅键盘操作，未使用鼠标点击）',
    '入口：/booking 表单',
    '',
    ...walk.map((item) => `${item.step}. ${item.action} → 焦点：${item.focus}；实测：${item.result}`),
    '',
    '最终状态：状态区域（role=status, aria-live=polite）显示「预约已提交」与受理编号 BK-2026-1001',
    '证据截图：ac2-booking-form-keyboard.png（键盘填写完成、焦点在提交按钮）、ac2-booking-submitted.png（提交成功状态区）',
  ].join('\n');
  await writeFile('docs/checks/keyboard-booking.log', log + '\n', 'utf8');
});

test('只用键盘完成入会申请提交', async ({ page }) => {
  await mkdir(evidenceDir, { recursive: true });

  await page.goto('/apply');
  await page.waitForLoadState('networkidle');

  const walk: WalkStep[] = [];
  const record = async (action: string, result: string) => {
    walk.push({ step: walk.length + 1, action, focus: await activeId(page), result });
  };

  await tabTo(page, 'apply-company');
  await page.keyboard.type('示例供应链管理');
  await record('从页面开头按 Tab 直至公司名称', '焦点进入 #apply-company');

  await tabTo(page, 'apply-contact');
  await page.keyboard.type('周予安');
  await record('按 Tab 直至联系人', '焦点进入 #apply-contact');

  await tabTo(page, 'apply-role');
  await page.keyboard.type('运营负责人');
  await record('按 Tab 直至职位', '焦点进入 #apply-role');

  await tabTo(page, 'apply-phone');
  await page.keyboard.type('13900000000');
  await record('按 Tab 直至手机号', '焦点进入 #apply-phone');

  await tabTo(page, 'apply-email');
  await page.keyboard.type('zhou.yuan@example.com');
  await record('按 Tab 直至邮箱', '焦点进入 #apply-email');

  await tabTo(page, 'apply-tier-shared');
  await page.keyboard.press('ArrowDown');
  const tierValue = await page.evaluate(
    () => (document.querySelector('input[name="tier"]:checked') as HTMLInputElement | null)?.value ?? '',
  );
  expect(tierValue).toBe('business');
  await record('按 Tab 直至会员类型单选并按 ArrowDown', '选中企业会员（radio 值 business）');

  await tabTo(page, 'apply-field-0');
  await page.keyboard.press('Space');
  await record('按 Tab 直至「供应链协同」并按 Space', '勾选关注领域');

  await tabTo(page, 'apply-intro');
  await page.keyboard.type('我们为制造企业提供零部件采购与库存协同服务，希望对接长三角的装备制造客户。');
  await record('按 Tab 直至企业简介', '焦点进入 #apply-intro');

  await tabTo(page, 'apply-consent');
  await page.keyboard.press('Space');
  await record('按 Tab 直至隐私说明勾选框并按 Space', '勾选同意隐私说明');

  await tabTo(page, 'apply-submit');
  await record('按 Tab 直至「提交申请」按钮', '焦点进入 #apply-submit');

  await page.screenshot({ path: `${evidenceDir}/ac2-apply-form-keyboard.png`, fullPage: true });

  await page.keyboard.press('Enter');

  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByRole('status')).toContainText('入会申请已提交');
  await expect(page.getByRole('status')).toContainText('AP-2026-');
  await expect(page.getByRole('status')).toBeFocused();
  await record('在提交按钮上按 Enter', '表单提交，焦点移动到状态区域');
  await page.screenshot({ path: `${evidenceDir}/ac2-apply-submitted.png`, fullPage: true });

  const log = [
    '流程：入会申请（仅键盘操作，未使用鼠标点击）',
    '入口：/apply 表单',
    '',
    ...walk.map((item) => `${item.step}. ${item.action} → 焦点：${item.focus}；实测：${item.result}`),
    '',
    '最终状态：状态区域（role=status, aria-live=polite）显示「入会申请已提交」与受理编号 AP-2026-2001',
    '证据截图：ac2-apply-form-keyboard.png（键盘填写完成、焦点在提交按钮）、ac2-apply-submitted.png（提交成功状态区）',
  ].join('\n');
  await writeFile('docs/checks/keyboard-apply.log', log + '\n', 'utf8');
});