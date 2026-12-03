import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { resources } from '../data/site';

export function ResourcesPage() {
  return (
    <>
      <PageHeader
        eyebrow="产业资源"
        title="产业资源"
        description="资源以需求为起点：会员提交具体诉求，顾问在会员网络内寻找可对接的对象，并跟进到第一次见面。"
      />

      <section className="section" aria-labelledby="resources-list-title">
        <div className="container">
          <h2 id="resources-list-title" className="sr-only">资源类别</h2>
          <div className="card-grid">
            {resources.map((resource) => (
              <article className="card" key={resource.title}>
                <p className="card-meta">{resource.tag}</p>
                <h3>{resource.title}</h3>
                <p>{resource.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--surface" aria-labelledby="resources-process-title">
        <div className="container">
          <div className="split">
            <div>
              <h2 id="resources-process-title">对接是怎么发生的</h2>
              <p className="muted">
                我们不承诺结果，但承诺每一次需求都有回应。对接记录对会员可见，包含成功与未成功的尝试。
              </p>
              <p><Link className="card-link" to="/apply">成为会员，提交第一个需求</Link></p>
            </div>
            <ol className="check-list">
              <li>提交需求：说明你需要什么、时间窗口与可提供的交换条件。</li>
              <li>顾问筛选：在会员名录中筛选 3 至 5 个潜在对象。</li>
              <li>双向确认：双方同意后再交换联系方式，避免无效打扰。</li>
              <li>线下见面：优先安排在空间内的洽谈室或活动现场。</li>
              <li>结果回访：两周后回访进展，未达成的需求进入下一轮匹配。</li>
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
