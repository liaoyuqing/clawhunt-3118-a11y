import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { tiers } from '../data/site';

export function MembershipPage() {
  return (
    <>
      <PageHeader
        eyebrow="会员权益"
        title="会员权益"
        description="三档会员覆盖从初创团队到产业机构的不同阶段。所有档位都需要通过入会审核，按自然月计费。"
      />

      <section className="section" aria-labelledby="tiers-title">
        <div className="container">
          <h2 id="tiers-title" className="sr-only">会员档位</h2>
          <div className="tier-grid">
            {tiers.map((tier) => (
              <article className={tier.featured ? 'tier tier--featured' : 'tier'} key={tier.name}>
                {tier.featured ? <span className="badge">最常选择</span> : null}
                <h3>{tier.name}</h3>
                <p className="tier-price">
                  {tier.price} <small>{tier.unit}</small>
                </p>
                <p className="muted">{tier.description}</p>
                <ul>
                  {tier.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
                </ul>
                <Link className={tier.featured ? 'btn btn-primary' : 'btn btn-ghost'} to="/apply">
                  申请{tier.name}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--surface" aria-labelledby="join-steps-title">
        <div className="container">
          <div className="split">
            <div>
              <h2 id="join-steps-title">入会流程</h2>
              <p className="muted">从提交申请到正式入驻，通常需要 5 至 10 个工作日。</p>
              <p><Link className="card-link" to="/apply">开始填写入会申请</Link></p>
            </div>
            <ol className="check-list">
              <li>提交申请：填写企业信息、联系人与关注领域。</li>
              <li>顾问沟通：会员顾问在 2 个工作日内联系，确认团队规模与空间需求。</li>
              <li>实地参观：安排一次空间导览与需求面谈。</li>
              <li>审核签约：审核通过后签署会员协议并完成首期付款。</li>
              <li>正式入驻：开通门禁、工位与会员系统账号。</li>
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}