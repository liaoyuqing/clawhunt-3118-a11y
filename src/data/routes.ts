export type SiteRoute = {
  path: string;
  label: string;
  evidence: string;
};

export const siteRoutes: SiteRoute[] = [
  { path: '/', label: '首页', evidence: 'route-01-home.png' },
  { path: '/spaces', label: '空间与场地', evidence: 'route-02-spaces.png' },
  { path: '/membership', label: '会员权益', evidence: 'route-03-membership.png' },
  { path: '/events', label: '活动日历', evidence: 'route-04-events.png' },
  { path: '/resources', label: '产业资源', evidence: 'route-05-resources.png' },
  { path: '/news', label: '空间动态', evidence: 'route-06-news.png' },
  { path: '/booking', label: '预约参观', evidence: 'route-07-booking.png' },
  { path: '/apply', label: '入会申请', evidence: 'route-08-apply.png' },
  { path: '/faq', label: '常见问题', evidence: 'route-09-faq.png' },
  { path: '/contact', label: '联系我们', evidence: 'route-10-contact.png' },
  { path: '/accessibility', label: '无障碍声明', evidence: 'route-11-accessibility.png' },
];
