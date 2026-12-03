import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { faqs } from '../data/site';

export function FaqPage() {
  return (
    <>
      <PageHeader
        eyebrow="常见问题"
        title="常见问题"
        description="关于参观、入会、场地使用与无障碍支持的常见问题。若这里没有你要的答案，欢迎直接联系我们。"
      />

      <section className="section" aria-labelledby="faq-list-title">
        <div className="container">
          <h2 id="faq-list-title">参观与入会</h2>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <details className="faq-item" key={faq.question} open={index === 0}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
          <p className="muted" style={{ marginTop: '1.5rem' }}>
            还有其他问题？<Link to="/contact">联系空间运营团队</Link>，或<Link to="/booking">预约一次参观</Link>当面聊。
          </p>
        </div>
      </section>
    </>
  );
}
