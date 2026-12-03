import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { SkipLink } from './components/SkipLink';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { HomePage } from './pages/HomePage';
import { SpacesPage } from './pages/SpacesPage';
import { MembershipPage } from './pages/MembershipPage';
import { EventsPage } from './pages/EventsPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { NewsPage } from './pages/NewsPage';
import { BookingPage } from './pages/BookingPage';
import { ApplyPage } from './pages/ApplyPage';
import { FaqPage } from './pages/FaqPage';
import { ContactPage } from './pages/ContactPage';
import { AccessibilityPage } from './pages/AccessibilityPage';

const titles: Record<string, string> = {
  '/': '青屿会员空间 · 办公、社群与产业连接',
  '/spaces': '空间与场地 · 青屿会员空间',
  '/membership': '会员权益 · 青屿会员空间',
  '/events': '活动日历 · 青屿会员空间',
  '/resources': '产业资源 · 青屿会员空间',
  '/news': '空间动态 · 青屿会员空间',
  '/booking': '预约参观 · 青屿会员空间',
  '/apply': '入会申请 · 青屿会员空间',
  '/faq': '常见问题 · 青屿会员空间',
  '/contact': '联系我们 · 青屿会员空间',
  '/accessibility': '无障碍声明 · 青屿会员空间',
};

export default function App() {
  const location = useLocation();

  useEffect(() => {
    document.title = titles[location.pathname] ?? '青屿会员空间';
  }, [location.pathname]);

  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/spaces" element={<SpacesPage />} />
          <Route path="/membership" element={<MembershipPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/apply" element={<ApplyPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/accessibility" element={<AccessibilityPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <SiteFooter />
    </>
  );
}

function NotFoundPage() {
  return (
    <div className="container section">
      <h1>页面不存在</h1>
      <p>你访问的地址可能已变更。可以返回首页，或查看空间与会员信息。</p>
      <p>
        <a className="btn btn-primary" href="/">返回首页</a>
      </p>
    </div>
  );
}
