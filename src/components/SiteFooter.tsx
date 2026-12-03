import { Link } from 'react-router-dom';
import { contactInfo } from '../data/site';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h2>青屿会员空间</h2>
            <p>
              面向成长型企业的会员制办公与产业连接空间。我们用空间承载协作，用社群连接资源。
              本站为演示站点，页面中的企业与活动信息均为虚构。
            </p>
            <p>{contactInfo.address}</p>
          </div>

          <nav aria-label="页脚快速入口">
            <h2>快速入口</h2>
            <ul className="footer-list">
              <li><Link to="/spaces">空间与场地</Link></li>
              <li><Link to="/membership">会员权益</Link></li>
              <li><Link to="/events">活动日历</Link></li>
              <li><Link to="/resources">产业资源</Link></li>
              <li><Link to="/news">空间动态</Link></li>
            </ul>
          </nav>

          <nav aria-label="页脚服务与支持">
            <h2>服务与支持</h2>
            <ul className="footer-list">
              <li><Link to="/booking">预约参观</Link></li>
              <li><Link to="/apply">入会申请</Link></li>
              <li><Link to="/faq">常见问题</Link></li>
              <li><Link to="/contact">联系我们</Link></li>
              <li><Link to="/accessibility">无障碍声明</Link></li>
            </ul>
          </nav>
        </div>

        <div className="footer-bottom">
          <span>© 2026 青屿会员空间 · 演示项目，数据均为虚构</span>
          <span>工作时间：{contactInfo.hours}</span>
        </div>
      </div>
    </footer>
  );
}
