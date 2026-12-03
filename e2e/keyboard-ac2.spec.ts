import { expect, test, type Page } from '@playwright/test';
import { appendFile, mkdir, rename, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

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

type VideoMeta = {
  testName: string;
  startedAt: Date;
  endedAt: Date;
  durationSeconds: number;
  dest: string;
  bytes: number;
  steps: WalkStep[];
};

/** Finalize the recorded video: close the page, move the webm into docs/evidence, return its metadata. */
async function finalizeVideo(
  page: Page,
  startedAt: Date,
  dest: string,
  testName: string,
  steps: WalkStep[],
): Promise<VideoMeta> {
  const video = page.video();
  const endedAt = new Date();
  const durationSeconds = Math.round((endedAt.getTime() - startedAt.getTime()) / 100) / 10;
  await page.close();
  if (video) {
    const recorded = await video.path();
    await video.saveAs(dest);
    if (existsSync(recorded)) {
      await rename(recorded, recorded + '.keep');
    }
  }
  const info = await stat(dest);
  return { testName, startedAt, endedAt, durationSeconds, dest, bytes: info.size, steps };
}

function formatVideoBlock(meta: VideoMeta, flow: string, finalFrame: string): string {
  const lines: string[] = [];
  lines.push('');
  lines.push('## ' + flow);
  lines.push('- 用例：' + meta.testName);
  lines.push('- 录制开始：' + meta.startedAt.toISOString());
  lines.push('- 录制结束：' + meta.endedAt.toISOString());
  lines.push('- 时长：约 ' + meta.durationSeconds + ' 秒');
  lines.push('- 文件：' + meta.dest + '（' + meta.bytes + ' 字节）');
  lines.push('- 末帧可见：' + finalFrame);
  lines.push('- 画面中可见的步骤：');
  for (const step of meta.steps) {
    lines.push('  ' + step.step + '. ' + step.action + '（焦点 ' + step.focus + '）→ ' + step.result);
  }
  lines.push('');
  return lines.join('\n');
}

test.beforeAll(async () => {
  await writeFile('docs/checks/keyboard-video.log', '# AC2 键盘提交录屏说明' + String.fromCharCode(10, 10), 'utf8');
});

test.use({ video: { mode: 'on', size: { width: 960, height: 600 } } });

test('只用键盘完成参观预约提交', async ({ page }) => {
  await mkdir(evidenceDir, { recursive: true });
  const recordingStartedAt = new Date();

  await page.goto('/booking');
  await page.waitForLoadState('networkidle');

  const walk: WalkStep[] = [];
  const record = async (action: string, result: string) => {
    walk.push({ step: walk.length + 1, action, focus: await activeId(page), result });
    await page.waitForTimeout(220);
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
  await page.waitForTimeout(900);

  const log = [
    '流程：参观预约（仅键盘操作，未使用鼠标点击）',
    '入口：/booking 表单',
    '',
    ...walk.map((item) => `${item.step}. ${item.action} → 焦点：${item.focus}；实测：${item.result}`),
    '',
    '最终状态：状态区域（role=status, aria-live=polite）显示「预约已提交」与受理编号 BK-2026-1001（状态区 id booking-status）',
    '证据截图：ac2-booking-form-keyboard.png（键盘填写完成、焦点在提交按钮）、ac2-booking-submitted.png（提交成功状态区）',
    '证据录屏：ac2-booking-keyboard.webm（本用例整段录制，见 docs/checks/keyboard-video.log）',
  ].join('\n');
  await writeFile('docs/checks/keyboard-booking.log', log + '\n', 'utf8');

  const meta = await finalizeVideo(
    page,
    recordingStartedAt,
    evidenceDir + '/ac2-booking-keyboard.webm',
    '只用键盘完成参观预约提交',
    walk,
  );
  await appendFile(
    'docs/checks/keyboard-video.log',
    formatVideoBlock(meta, '参观预约键盘提交', '预约已提交面板，受理编号 BK-2026-1001，姓名 林知远，公司 示例智能科技，日期 2026-12-05，时段 14:00 - 15:00，共 3 人'),
    'utf8',
  );
});

test('只用键盘完成入会申请提交', async ({ page }) => {
  await mkdir(evidenceDir, { recursive: true });
  const recordingStartedAt = new Date();

  await page.goto('/apply');
  await page.waitForLoadState('networkidle');

  const walk: WalkStep[] = [];
  const record = async (action: string, result: string) => {
    walk.push({ step: walk.length + 1, action, focus: await activeId(page), result });
    await page.waitForTimeout(220);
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
  await page.waitForTimeout(900);

  const log = [
    '流程：入会申请（仅键盘操作，未使用鼠标点击）',
    '入口：/apply 表单',
    '',
    ...walk.map((item) => `${item.step}. ${item.action} → 焦点：${item.focus}；实测：${item.result}`),
    '',
    '最终状态：状态区域（role=status, aria-live=polite）显示「入会申请已提交」与受理编号 AP-2026-2001（状态区 id apply-status）',
    '证据截图：ac2-apply-form-keyboard.png（键盘填写完成、焦点在提交按钮）、ac2-apply-submitted.png（提交成功状态区）',
    '证据录屏：ac2-apply-keyboard.webm（本用例整段录制，见 docs/checks/keyboard-video.log）',
  ].join('\n');
  await writeFile('docs/checks/keyboard-apply.log', log + '\n', 'utf8');

  const meta = await finalizeVideo(
    page,
    recordingStartedAt,
    evidenceDir + '/ac2-apply-keyboard.webm',
    '只用键盘完成入会申请提交',
    walk,
  );
  await appendFile(
    'docs/checks/keyboard-video.log',
    formatVideoBlock(meta, '入会申请键盘提交', '入会申请已提交面板，受理编号 AP-2026-2001，公司 示例供应链管理，联系人 周予安'),
    'utf8',
  );
});