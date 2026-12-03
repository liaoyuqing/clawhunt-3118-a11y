import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { events } from '../data/site';

export function EventsPage() {
  return (
    <>
      <PageHeader
        eyebrow="活动日历"
        title="活动日历"
        description="资源对接、能力工作坊与社群活动常年排期。会员可在会员中心报名，非会员可申请旁听名额。"
      />

      <section className="section" aria-labelledby="events-list-title">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="events-list-title">近期活动</h2>
              <p>以下时间为场地所在时区，活动开始前 15 分钟开放签到。</p>
            </div>
            <Link className="card-link" to="/booking">预约参观空间</Link>
          </div>
          <div className="card-grid">
            {events.map((event) => (
              <article className="card" key={event.id}>
                <p className="card-meta">
                  <time dateTime={event.date}>{event.date}</time> · {event.time}
                </p>
                <h3>{event.title}</h3>
                <p>{event.summary}</p>
                <p className="card-meta">{event.kind} · 需提前报名</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--surface" aria-labelledby="events-note-title">
        <div className="container">
          <h2 id="events-note-title">报名与到场说明</h2>
          <div className="split">
            <ul className="check-list">
              <li>会员报名优先，名额满后开放候补。</li>
              <li>连续两次无故缺席，将暂停下一个月的报名资格。</li>
              <li>活动照片可能用于空间月度简报，如不希望出镜请提前告知。</li>
            </ul>
            <div className="note">
              <p>需要无障碍座位、手语翻译或安静休息区，请在报名时备注，我们会提前准备。</p>
              <p>活动咨询：<Link to="/contact">联系空间运营团队</Link>。</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
