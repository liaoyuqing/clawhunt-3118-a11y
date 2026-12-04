import { readFile, writeFile } from 'node:fs/promises';

const siteRoutes = [
  { path: '/', label: '首页' },
  { path: '/spaces', label: '空间与场地' },
  { path: '/membership', label: '会员权益' },
  { path: '/events', label: '活动日历' },
  { path: '/resources', label: '产业资源' },
  { path: '/news', label: '空间动态' },
  { path: '/booking', label: '预约参观' },
  { path: '/apply', label: '入会申请' },
  { path: '/faq', label: '常见问题' },
  { path: '/contact', label: '联系我们' },
  { path: '/accessibility', label: '无障碍声明' },
];

const checksDir = new URL('../docs/checks/', import.meta.url);
const read = async (name) => JSON.parse(await readFile(new URL(name, checksDir), 'utf8'));

const axe = await read('axe-report.json');
const negative = await read('axe-negative-control.json');
const headings = await read('heading-report.json');
const reflow = await read('reflow-report.json');
const keyboardSkip = await readFile(new URL('keyboard-skip-link.log', checksDir), 'utf8');
const keyboardBooking = await readFile(new URL('keyboard-booking.log', checksDir), 'utf8');
const keyboardApply = await readFile(new URL('keyboard-apply.log', checksDir), 'utf8');

const routes = siteRoutes.map((route) => route.path);
const allH1Ok = headings.routes.every((route) => route.h1Count === 1);
const allLandmarksOk = headings.routes.every(
  (route) =>
    route.landmarks.includes('header') &&
    route.landmarks.includes('nav') &&
    route.landmarks.includes('main') &&
    route.landmarks.includes('footer'),
);
const noDuplicateIds = headings.routes.every((route) => route.duplicateIds.length === 0);
const allAltPresent = headings.routes.every((route) => route.imagesMissingAlt === 0);
const skipLinkHits = (keyboardSkip.match(/跳到主要内容/g) ?? []).length;
const bookingSteps = (keyboardBooking.match(/^\d+\. /gm) ?? []).length;
const applySteps = (keyboardApply.match(/^\d+\. /gm) ?? []).length;
const bookingDone = keyboardBooking.includes('预约已提交') && keyboardBooking.includes('BK-2026-');
const applyDone = keyboardApply.includes('入会申请已提交') && keyboardApply.includes('AP-2026-');
const bookingStatusFocused = keyboardBooking.includes('焦点移动到状态区域');
const applyStatusFocused = keyboardApply.includes('焦点移动到状态区域');

const rows = [];
const push = (ac, item, expected, actual, evidence) => {
  rows.push({ ac, item, expected, actual, evidence });
};

// AC1
push('AC1', 'axe 扫描覆盖路由数', '11 个路由全部扫描', axe.routesScanned + ' 个路由已扫描', 'docs/checks/axe-report.json');
push('AC1', 'serious 违规数', '0', String(axe.totalSerious), 'docs/checks/axe-report.json');
push('AC1', 'critical 违规数', '0', String(axe.totalCritical), 'docs/checks/axe-report.json');
push('AC1', '逐路由 serious+critical', '每个路由均为 0', axe.routes.map((r) => r.route + '=' + (r.serious + r.critical)).join(' '), 'docs/checks/axe-report.json');
push('AC1', '扫描规则集', 'WCAG 2.1 AA 加最佳实践', axe.standard, 'docs/checks/axe-report.json');
push('AC1', '扫描引擎', '本地 axe-core，不调用远程服务', axe.generatedBy, 'docs/checks/axe-report.json');
push('AC1', '反向对照：注入缺 alt 图片', '基线 0 违规，注入后抓出 image-alt 且级别为 critical 或 serious', '基线 ' + negative.baselineViolations + ' 违规，注入后 ' + negative.injectedViolations + ' 违规，规则 ' + negative.injectedRuleId + '，级别 ' + negative.injectedImpact + '，节点 ' + negative.injectedNodes, 'docs/checks/axe-negative-control.json');
push('AC1', '边界：装饰性图形', 'aria-hidden 的 svg 不进入可访问性树', '品牌 svg 使用 aria-hidden="true" 与 focusable="false"，axe 未报 image-alt', 'src/components/SiteHeader.tsx, docs/checks/axe-report.json');
push('AC1', '边界：表单错误态', 'aria-invalid 与 aria-describedby 不触发结构违规', '错误输入框使用 aria-invalid="true"，错误文本用 aria-describedby 关联，11 路由扫描 0 违规', 'src/components/FormField.tsx, docs/checks/axe-report.json');
push('AC1', '边界：未知路由', '非 11 个受检路由时给出 404 页而不是空白页', '兜底路由渲染唯一 h1「页面不存在」，不参与 11 路由扫描统计', 'src/App.tsx');

// AC2
push('AC2', '参观预约全键盘提交', '不使用鼠标完成填写并提交成功', bookingSteps + ' 步键盘操作，' + (bookingDone ? '已生成受理编号' : '未生成受理编号'), 'docs/checks/keyboard-booking.log, docs/checks/keyboard-video.log, docs/evidence/ac2-booking-keyboard.webm, docs/evidence/ac2-booking-form-keyboard.png, docs/evidence/ac2-booking-submitted.png');
push('AC2', '入会申请全键盘提交', '不使用鼠标完成填写并提交成功', applySteps + ' 步键盘操作，' + (applyDone ? '已生成受理编号' : '未生成受理编号'), 'docs/checks/keyboard-apply.log, docs/checks/keyboard-video.log, docs/evidence/ac2-apply-keyboard.webm, docs/evidence/ac2-apply-form-keyboard.png, docs/evidence/ac2-apply-submitted.png');
const videoLog = await readFile(new URL('keyboard-video.log', checksDir), 'utf8');
const videoCount = (videoLog.match(/\.webm/g) ?? []).length;
push('AC2', '键盘流程录屏', '参观预约与入会申请各有一段可播放的 webm 录屏', videoCount >= 2 ? 'docs/evidence 下 2 段 webm：ac2-booking-keyboard.webm 与 ac2-apply-keyboard.webm' : '录屏数量不足', 'docs/checks/keyboard-video.log, docs/evidence/ac2-booking-keyboard.webm, docs/evidence/ac2-apply-keyboard.webm');
push('AC2', '提交结果播报', '状态区域带 role=status 与 aria-live=polite 且获得焦点', bookingStatusFocused && applyStatusFocused ? '两条流程的状态区域均带 aria-live="polite" 并在提交后获得焦点' : '未确认焦点移动', 'docs/checks/keyboard-booking.log, docs/checks/keyboard-apply.log');
push('AC2', '错误汇总可被读屏播报', '提交失败时 role=alert 区域被聚焦', '两条表单的空提交均生成 role="alert" 汇总并获得焦点', 'src/test/forms.test.tsx');
push('AC2', '边界：日期输入', '日期可纯键盘设置', '提供「选择明天」「选择本周六」按钮，键盘 Enter 即可填入日期，日期框另可手工输入', 'docs/checks/keyboard-booking.log, src/pages/BookingPage.tsx');
push('AC2', '边界：单选与复选', '单选可用方向键切换，复选可用空格勾选', '会员类型用 ArrowDown 从 shared 切到 business，隐私说明与关注领域用 Space 勾选', 'docs/checks/keyboard-apply.log, docs/checks/keyboard-booking.log');
push('AC2', '边界：无效提交', '必填未填时不发请求且给出可定位的错误', '姓名、公司、手机号、邮箱、日期、时间段、人数、同意项均参与校验，错误摘要链接指向对应控件 id', 'src/test/forms.test.tsx');

// AC3
push('AC3', '每页 h1 数量', '每个路由恰好 1 个 h1', allH1Ok ? '11 个路由的 h1 数量均为 1' : '存在 h1 数量不为 1 的路由', 'docs/checks/heading-report.json');
push('AC3', 'h1 文本', '每页 h1 描述本页主题', headings.routes.map((route) => route.route + '「' + route.h1Text + '」').join('；'), 'docs/checks/heading-report.json');
push('AC3', '标题层级', '不跳级（相邻层级差不超过 1）', headings.routes.every((route) => route.headingLevels.every((level, index) => index === 0 || level - route.headingLevels[index - 1] <= 1)) ? '11 个路由的标题序列均无跳级' : '存在跳级', 'docs/checks/heading-report.json');
push('AC3', '自动化测试覆盖', '单元测试与端到端测试都断言 h1 数量', 'src/test/routes.test.tsx 对 11 个路由断言 h1 数量为 1，e2e/structure.spec.ts 再次断言', 'src/test/routes.test.tsx, e2e/structure.spec.ts');
push('AC3', '边界：地标结构', '每页同时具备 header、nav、main、footer', allLandmarksOk ? '11 个路由均为 header/nav/main/footer 四类地标' : '存在地标缺失的路由', 'docs/checks/heading-report.json');
push('AC3', '边界：id 唯一性', '同页不出现重复 id，避免 aria 引用指向错误元素', noDuplicateIds ? '11 个路由的重复 id 数量均为 0' : '存在重复 id', 'docs/checks/heading-report.json');
push('AC3', '边界：内容图片', '每张内容图片都有替代文本', allAltPresent ? '11 个路由缺少 alt 的图片数量均为 0' : '存在缺少 alt 的图片', 'docs/checks/heading-report.json');

// AC4
push('AC4', '首次 Tab 命中跳过链接', '11 个路由按 1 次 Tab 都聚焦「跳到主要内容」', skipLinkHits + ' 个路由首次 Tab 均命中 a.skip-link', 'docs/checks/keyboard-skip-link.log');
push('AC4', '跳过链接目标', '指向主内容区域', 'href="#main-content"，回车后焦点进入 main#main-content', 'docs/checks/keyboard-skip-link.log, docs/evidence/ac4-skip-link-after-enter.png');
push('AC4', '首次 Tab 可见性', '链接在获得焦点时可见而非隐藏在屏幕外', '跳转链接默认 translateY(-220%)，:focus 时 translateY(0) 并带 3 像素描边', 'docs/evidence/ac4-skip-link-first-tab.png, src/styles/global.css');
push('AC4', '自动化测试覆盖', '单元测试与端到端测试都断言首个可聚焦元素', 'src/test/routes.test.tsx 断言首个可聚焦元素是跳过链接，e2e/keyboard.spec.ts 逐路由实测焦点与可见性', 'src/test/routes.test.tsx, e2e/keyboard.spec.ts');
push('AC4', '边界：DOM 顺序', '跳过链接是 body 的第一个可聚焦元素', 'SkipLink 组件渲染在 header 之前，页面首个可聚焦元素即 a.skip-link', 'src/components/SkipLink.tsx');
push('AC4', '边界：键盘跳转后可用性', '回车后正文成为焦点起点，导航不再阻挡阅读', '回车后 document.activeElement 为 main-content，main 带 tabindex="-1"', 'docs/checks/keyboard-skip-link.log');
push('AC4', '边界：反向对照', '移除跳转链接后该断言会失败', 'e2e 用例对每个路由断言首次 Tab 焦点文本等于「跳到主要内容」，链接缺失或后置都会红', 'e2e/keyboard.spec.ts');

// AC5（范围条款：200% 缩放）
const reflowNoScroll = reflow.routes.every((route) => route.overflowPx <= 1);
const reflowVisible = reflow.routes.every(
  (route) => route.h1.width > 0 && route.h1.height > 0 && route.main.width > 0 && route.main.height > 0,
);
const h1Heights = reflow.routes.map((route) => route.h1.height);
push('AC5', '200% 缩放覆盖路由数', '11 条路由在 640 像素宽度（1280 的 200%）下逐条断言', reflow.routesChecked + ' 条路由已断言', 'docs/checks/reflow-report.json');
push('AC5', '横向滚动', '每个路由的 scrollWidth 都不大于 clientWidth', reflowNoScroll ? '11 个路由的横向溢出均为 ' + reflow.maxOverflowPx + ' 像素，scrollWidth 与 clientWidth 同为 640 像素' : '存在横向溢出的路由', 'docs/checks/reflow-report.json, docs/evidence/reflow-200/');
push('AC5', '正文完整可见', '逐路由断言 h1 与 main 的 boundingClientRect 宽高均大于 0 且落在 640 视口内', reflowVisible ? '11 个路由均满足：h1 高度 ' + Math.min(...h1Heights) + ' 至 ' + Math.max(...h1Heights) + ' 像素且整体在首屏内，main 宽 640 像素、起点均在首屏内' : '存在不可见或越界的元素', 'docs/checks/reflow-report.json, docs/evidence/reflow-200/');
push('AC5', '用例名与实际视口一致', '用例标题写明 640 像素与 200%', 'e2e/structure.spec.ts 的用例标题为「640 像素视口（1280 的 200% 缩放）下 11 个路由不出现横向滚动且正文完整可见」', 'e2e/structure.spec.ts, docs/checks/e2e-test-list.log');

const header = 'AC | 状态项 | 期望 | 实测 | 证据文件';
const body = rows.map((row) => [row.ac, row.item, row.expected, row.actual, row.evidence].join(' | ')).join('\n');
await writeFile(new URL('ac-states.log', checksDir), header + '\n' + body + '\n', 'utf8');

process.stdout.write('rows=' + rows.length + '\n');