import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { venues } from '../data/site';

export function SpacesPage() {
  return (
    <>
      <PageHeader
        eyebrow="空间与场地"
        title="空间与场地"
        description="四类空间覆盖日常办公、客户洽谈、项目路演与社群活动。所有空间均可按小时预约，会员享有优先档期。"
      />

      <section className="section" aria-labelledby="spaces-list-title">
        <div className="container">
          <h2 id="spaces-list-title" className="sr-only">空间列表</h2>
          <div className="card-grid">
            {venues.map((venue) => (
              <article className="card venue-card" key={venue.slug}>
                <figure>
                  <img src={venue.image} alt={venue.alt} width="800" height="500" loading="lazy" />
                </figure>
                <div className="venue-body">
                  <h2>{venue.name}</h2>
                  <p>{venue.summary}</p>
                  <ul className="venue-facts">
                    {venue.facts.map((fact) => <li key={fact}>{fact}</li>)}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--surface" aria-labelledby="spaces-rules-title">
        <div className="container">
          <div className="split">
            <div>
              <h2 id="spaces-rules-title">使用规则</h2>
              <p className="muted">
                空间按预约时段开放，超时使用会顺延计费。需要布置场地的活动，请至少提前 2 个工作日沟通。
              </p>
              <p><Link className="card-link" to="/booking">预约参观或场地</Link></p>
            </div>
            <ul className="check-list">
              <li>会员每月包含的会议室小时数当月有效，不结转。</li>
              <li>活动场地布置与撤场时间计入预约时段。</li>
              <li>超过 30 人的活动需提交安全预案与来宾名单。</li>
              <li>空间内禁止吸烟，宠物需在公共区域使用牵引绳。</li>
              <li>如需无障碍协助，请在预约备注中说明，我们会安排同事在入口迎接。</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
