import { PageHeader } from '../components/PageHeader';
import { news } from '../data/site';

export function NewsPage() {
  return (
    <>
      <PageHeader
        eyebrow="空间动态"
        title="空间动态"
        description="空间改造、会员大会与联合参展的进展记录。所有内容为演示数据，不涉及真实企业信息。"
      />

      <section className="section" aria-labelledby="news-list-title">
        <div className="container">
          <h2 id="news-list-title">最新动态</h2>
          <ul className="news-list">
            {news.map((item) => (
              <li key={item.title}>
                <article className="news-item">
                  <time dateTime={item.date}>{item.date}</time>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
