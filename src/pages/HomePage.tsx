import { Link } from 'react-router-dom';
import { events, resources, tiers, venues } from '../data/site';

export function HomePage() {
  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">会员制产业空间 · 滨江</p>
            <h1 id="home-title">把办公室，变成产业连接的入口</h1>
            <p className="hero-lead">
              青屿会员空间为成长型企业提供可生长的办公场地、稳定的同侪社群与真实的资源对接。
              先来坐一坐，再决定要不要把团队搬进来。
            </p>
            <div className="hero-actions">
              <Link className="btn btn-accent" to="/booking">预约参观</Link>
              <Link className="btn btn-ghost" to="/membership">了解会员权益</Link>
            </div>
          </div>
          <div className="hero-panel">
            <h2>空间速览</h2>
            <ul className="stat-list">
              <li>
                <span className="stat-value">100</span>
                <span className="stat-label">家会员企业</span>
              </li>
              <li>
                <span className="stat-value">12</span>
                <span className="stat-label">个主题社群</span>
              </li>
              <li>
                <span className="stat-value">46</span>
                <span className="stat-label">场年度活动</span>
              </li>
            </ul>
            <p className="hero-note">6,800 平方米空间 · 24 小时门禁 · 步行 8 分钟可达地铁</p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="home-spaces-title">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">空间</p>
              <h2 id="home-spaces-title">四种场景，一套使用规则</h2>
              <p>从两人对谈到八十人路演，空间按小时开放，会员优先预约。</p>
            </div>
            <Link className="card-link" to="/spaces">查看全部空间</Link>
          </div>
          <div className="card-grid">
            {venues.slice(0, 3).map((venue) => (
              <article className="card venue-card" key={venue.slug}>
                <figure>
                  <img src={venue.image} alt={venue.alt} width="800" height="500" loading="lazy" />
                </figure>
                <div className="venue-body">
                  <h3>{venue.name}</h3>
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

      <section className="section section--surface" aria-labelledby="home-membership-title">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">会员</p>
              <h2 id="home-membership-title">按团队阶段选择的会员档位</h2>
              <p>所有档位都包含活动参与资格与资源对接入口，差异在工位、会议室与顾问服务。</p>
            </div>
            <Link className="card-link" to="/membership">比较会员权益</Link>
          </div>
          <div className="tier-grid">
            {tiers.map((tier) => (
              <article className={tier.featured ? 'tier tier--featured' : 'tier'} key={tier.name}>
                {tier.featured ? <span className="badge">最常选择</span> : null}
                <h3>{tier.name}</h3>
                <p className="tier-price">
                  {tier.price} <small>{tier.unit}</small>
                </p>
                <p className="muted">{tier.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="home-events-title">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">活动</p>
              <h2 id="home-events-title">接下来在空间里发生的事</h2>
              <p>活动优先向会员开放，部分场次对预约参观者开放旁听名额。</p>
            </div>
            <Link className="card-link" to="/events">查看活动日历</Link>
          </div>
          <div className="card-grid">
            {events.slice(0, 3).map((event) => (
              <article className="card" key={event.id}>
                <p className="card-meta">
                  <time dateTime={event.date}>{event.date}</time> · {event.time}
                </p>
                <h3>{event.title}</h3>
                <p>{event.summary}</p>
                <p className="card-meta">{event.kind}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="home-resources-title">
        <div className="container">
          <div className="split">
            <div>
              <p className="eyebrow">资源</p>
              <h2 id="home-resources-title">会员之间的真实协作</h2>
              <p className="lead">
                资源不是一份名录，而是一组可以被发起的动作：提交需求、被顾问撮合、在活动上见面、
                把合作落到合同。我们记录每一次对接，也接受没有结果的对接。
              </p>
              <p><Link className="card-link" to="/resources">浏览资源类别</Link></p>
            </div>
            <div className="panel">
              <h3>本季度对接数据</h3>
              <ul className="check-list">
                {resources.slice(0, 4).map((item) => (
                  <li key={item.title}>{item.title}：{item.summary}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="home-cta-title">
        <div className="container">
          <div className="panel">
            <div className="split">
              <div>
                <h2 id="home-cta-title">先来看看，再决定</h2>
                <p className="muted">每个工作日三场导览，约 40 分钟。也可以直接提交入会申请，由会员顾问与你联系。</p>
              </div>
              <div className="hero-actions">
                <Link className="btn btn-primary" to="/booking">预约参观</Link>
                <Link className="btn btn-ghost" to="/apply">提交入会申请</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
