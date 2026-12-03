import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { contactInfo } from '../data/site';

export function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="联系我们"
        title="联系我们"
        description="空间位于滨江市青屿路 18 号，工作日全天开放。参观、场地与入会咨询都可以通过下面的方式联系。"
      />

      <section className="section" aria-labelledby="contact-details-title">
        <div className="container">
          <h2 id="contact-details-title" className="sr-only">联系方式</h2>
          <div className="contact-grid">
            <div className="contact-block">
              <h2>地址</h2>
              <p>{contactInfo.address}</p>
              <p>地铁 2 号线青屿站 B 口步行 8 分钟，园区地面停车位 40 个。</p>
            </div>
            <div className="contact-block">
              <h2>电话</h2>
              <p><a href={contactInfo.phoneHref}>{contactInfo.phone}</a></p>
              <p>工作时间内接听，非工作时间可留言。</p>
            </div>
            <div className="contact-block">
              <h2>邮箱</h2>
              <p><a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a></p>
              <p>参观与入会咨询建议使用邮件，便于附上资料。</p>
            </div>
            <div className="contact-block">
              <h2>开放时间</h2>
              <p>{contactInfo.hours}</p>
              <p>法定节假日开放时间另行通知。</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--surface" aria-labelledby="contact-visit-title">
        <div className="container">
          <div className="split">
            <div>
              <h2 id="contact-visit-title">到访与无障碍支持</h2>
              <p className="muted">
                一层入口设有坡道与自动门，电梯可达全部楼层，二层设有无障碍卫生间。
                需要陪同或安静休息区，请提前告知，我们会安排同事在入口迎接。
              </p>
              <p>
                <Link className="card-link" to="/booking">预约参观</Link>
                <span aria-hidden="true"> · </span>
                <Link className="card-link" to="/accessibility">查看无障碍声明</Link>
              </p>
            </div>
            <div className="note">
              <p>访客请在一层前台登记，出示预约确认信息后可领取访客卡。</p>
              <p>空间内提供免费饮用水与无线网络，会议室配备 HDMI 与 USB-C 接口。</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
