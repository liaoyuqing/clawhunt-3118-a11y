import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { contactInfo } from '../data/site';

const measures = [
  '每个页面提供「跳到主要内容」链接，首次按 Tab 键即可看到并跳过导航。',
  '页面使用 header、nav、main、footer 地标，标题层级从唯一的一级标题开始，不跳级。',
  '所有链接、按钮、表单控件与折叠面板都可用键盘操作，焦点样式为 3 像素实线描边并保留足够对比度。',
  '表单控件都有关联的 label；错误摘要使用 role="alert" 播报，字段错误通过 aria-describedby 与输入框关联。',
  '内容图片提供替代文本，装饰性图形使用空的 alt 属性并从辅助技术中隐藏。',
  '正文文字对比度不低于 4.5:1，大号文字不低于 3:1；交互控件的边框与焦点指示不低于 3:1。',
  '页面在 200% 缩放与 320 像素宽视口下不出现横向滚动，正文可正常阅读。',
  '支持键盘直接提交参观预约与入会申请，提交结果通过状态区域播报。',
];

export function AccessibilityPage() {
  return (
    <>
      <PageHeader
        eyebrow="无障碍声明"
        title="无障碍声明"
        description="我们以 WCAG 2.1 AA 为目标持续改造本站。这份声明说明已经完成的工作、已知限制与反馈渠道。"
      />

      <section className="section" aria-labelledby="a11y-standard-title">
        <div className="container">
          <div className="split">
            <div>
              <h2 id="a11y-standard-title">目标与标准</h2>
              <p className="muted">
                本站参照《Web 内容无障碍指南》2.1 版 AA 级要求进行设计与测试，
                并使用 axe-core 在持续集成中扫描全部 11 个路由，出现严重或致命问题时构建失败。
              </p>
              <p className="muted">声明更新日期：2026 年 12 月 1 日。</p>
            </div>
            <div className="panel">
              <h3>已完成的改造</h3>
              <ul className="check-list">
                {measures.map((measure) => <li key={measure}>{measure}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--surface" aria-labelledby="a11y-limits-title">
        <div className="container">
          <h2 id="a11y-limits-title">已知限制</h2>
          <ul className="check-list">
            <li>空间平面图目前以文字说明替代图形地图，读屏用户可获得同等信息。</li>
            <li>第三方支付页面不在本站范围内，其无障碍表现由支付服务商负责。</li>
            <li>活动照片的替代文本由运营团队人工撰写，可能存在描述不够细致的情况。</li>
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="a11y-feedback-title">
        <div className="container">
          <h2 id="a11y-feedback-title">反馈渠道</h2>
          <p>
            如果你在使用读屏、键盘或放大镜访问本站时遇到障碍，请发送邮件至
            <a href={`mailto:${contactInfo.email}`}> {contactInfo.email}</a>，
            或在工作时间致电 <a href={contactInfo.phoneHref}>{contactInfo.phone}</a>。
            我们会在 2 个工作日内回复，并说明处理计划。
          </p>
          <p className="muted">
            需要预约参观？<Link to="/booking">使用无障碍友好的预约表单</Link>。
          </p>
        </div>
      </section>
    </>
  );
}
