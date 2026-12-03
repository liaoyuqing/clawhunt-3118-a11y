import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from 'tdesign-react';
import { PageHeader } from '../components/PageHeader';
import { FormField, FormGroup } from '../components/FormField';
import { ErrorSummary, type FieldError } from '../components/ErrorSummary';
import { SuccessPanel } from '../components/SuccessPanel';
import { submitBooking } from '../api/mock';

type BookingValues = {
  name: string;
  company: string;
  phone: string;
  email: string;
  date: string;
  slot: string;
  party: string;
  interests: string[];
  notes: string;
  consent: boolean;
};

const initialValues: BookingValues = {
  name: '',
  company: '',
  phone: '',
  email: '',
  date: '',
  slot: '',
  party: '2',
  interests: [],
  notes: '',
  consent: false,
};

const interestOptions = ['工位与办公', '会议室', '活动与社群', '资源对接'];
const slotOptions = ['10:00 - 11:00', '14:00 - 15:00', '16:00 - 17:00'];

function toIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function todayIso(): string {
  return toIso(new Date());
}

function tomorrowIso(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return toIso(date);
}

function nextSaturdayIso(): string {
  const date = new Date();
  const distance = (6 - date.getDay() + 7) % 7 || 7;
  date.setDate(date.getDate() + distance);
  return toIso(date);
}

function validate(values: BookingValues): FieldError[] {
  const errors: FieldError[] = [];
  const add = (id: string, label: string, message: string) => {
    errors.push({ id, label, message });
  };

  if (!values.name.trim()) {
    add('booking-name', '姓名', '请填写姓名');
  }
  if (!values.company.trim()) {
    add('booking-company', '公司名称', '请填写公司名称');
  }
  if (!values.phone.trim()) {
    add('booking-phone', '手机号', '请填写手机号');
  } else if (!/^1[3-9]\d{9}$/.test(values.phone.trim())) {
    add('booking-phone', '手机号', '请填写 11 位手机号');
  }
  if (!values.email.trim()) {
    add('booking-email', '邮箱', '请填写邮箱');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    add('booking-email', '邮箱', '邮箱格式不正确');
  }
  if (!values.date) {
    add('booking-date', '参观日期', '请选择参观日期');
  } else if (values.date < todayIso()) {
    add('booking-date', '参观日期', '参观日期不能早于今天');
  }
  if (!values.slot) {
    add('booking-slot', '时间段', '请选择时间段');
  }
  const party = Number(values.party);
  if (!values.party.trim()) {
    add('booking-party', '人数', '请填写人数');
  } else if (!Number.isInteger(party) || party < 1 || party > 20) {
    add('booking-party', '人数', '人数需为 1 至 20 的整数');
  }
  if (!values.consent) {
    add('booking-consent', '隐私说明', '请勾选同意隐私说明');
  }

  return errors;
}

export function BookingPage() {
  const [values, setValues] = useState<BookingValues>(initialValues);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [status, setStatus] = useState<'idle' | 'error' | 'submitting' | 'success'>('idle');
  const [reference, setReference] = useState('');
  const [submitCount, setSubmitCount] = useState(0);
  const summaryRef = useRef<HTMLDivElement | null>(null);
  const successRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (status === 'error') {
      summaryRef.current?.focus();
    }
  }, [status, submitCount]);

  useEffect(() => {
    if (status === 'success') {
      successRef.current?.focus();
    }
  }, [status]);

  const errorOf = (id: string) => errors.find((error) => error.id === id)?.message;

  const update = <K extends keyof BookingValues>(key: K, value: BookingValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const toggleInterest = (interest: string) => {
    setValues((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest],
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setSubmitCount((count) => count + 1);
    if (nextErrors.length > 0) {
      setStatus('error');
      return;
    }
    setStatus('submitting');
    const result = await submitBooking(values);
    setReference(result.reference);
    setStatus('success');
  };

  const resetForm = () => {
    setValues(initialValues);
    setErrors([]);
    setReference('');
    setStatus('idle');
  };

  return (
    <>
      <PageHeader
        eyebrow="预约参观"
        title="预约参观"
        description="填写下面的信息，会员顾问会在 1 个工作日内电话确认。每场导览约 40 分钟，可携带 1 位同事同行。"
      />

      <section className="section" aria-labelledby="booking-form-title">
        <div className="container">
          <div className="form-layout">
            <div>
              {status === 'success' && reference ? (
                <SuccessPanel
                  id="booking-status"
                  title="预约已提交"
                  reference={reference}
                  panelRef={successRef}
                >
                  <p>
                    我们已收到 {values.name}（{values.company}）的参观预约：{values.date} {values.slot}，
                    共 {values.party} 人。会员顾问会在 1 个工作日内与你确认。
                  </p>
                  <p className="form-status-note">
                    演示环境：本次提交仅写入浏览器内存，未发送到任何服务器。
                  </p>
                  <p>
                    <Button className="btn btn-ghost" onClick={resetForm}>再预约一次</Button>
                  </p>
                </SuccessPanel>
              ) : (
                <form className="form-card" onSubmit={handleSubmit} noValidate aria-labelledby="booking-form-title">
                  <h2 id="booking-form-title">填写预约信息</h2>
                  <p className="form-status-note">
                    带 <span aria-hidden="true">*</span><span className="sr-only">星号</span> 的为必填项。
                    演示环境：提交仅保存在浏览器内存中。
                  </p>

                  <ErrorSummary errors={errors} summaryRef={summaryRef} />

                  <div className="form-grid">
                    <FormField id="booking-name" label="姓名" required error={errorOf('booking-name')}>
                      {(aria) => (
                        <input
                          className="input"
                          type="text"
                          autoComplete="name"
                          value={values.name}
                          onChange={(event) => update('name', event.target.value)}
                          {...aria}
                        />
                      )}
                    </FormField>

                    <FormField id="booking-company" label="公司名称" required error={errorOf('booking-company')}>
                      {(aria) => (
                        <input
                          className="input"
                          type="text"
                          autoComplete="organization"
                          value={values.company}
                          onChange={(event) => update('company', event.target.value)}
                          {...aria}
                        />
                      )}
                    </FormField>

                    <FormField
                      id="booking-phone"
                      label="手机号"
                      hint="用于参观当天联系，格式为 11 位手机号。"
                      required
                      error={errorOf('booking-phone')}
                    >
                      {(aria) => (
                        <input
                          className="input"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel"
                          value={values.phone}
                          onChange={(event) => update('phone', event.target.value)}
                          {...aria}
                        />
                      )}
                    </FormField>

                    <FormField id="booking-email" label="邮箱" required error={errorOf('booking-email')}>
                      {(aria) => (
                        <input
                          className="input"
                          type="email"
                          autoComplete="email"
                          value={values.email}
                          onChange={(event) => update('email', event.target.value)}
                          {...aria}
                        />
                      )}
                    </FormField>

                    <FormField
                      id="booking-date"
                      label="参观日期"
                      hint="仅可选择今天或之后的日期。"
                      required
                      error={errorOf('booking-date')}
                    >
                      {(aria) => (
                        <>
                          <input
                            className="input"
                            type="date"
                            min={todayIso()}
                            value={values.date}
                            onChange={(event) => update('date', event.target.value)}
                            {...aria}
                          />
                          <div className="quick-picks">
                            <button
                              id="booking-date-tomorrow"
                              type="button"
                              className="btn btn-ghost btn-small"
                              onClick={() => update('date', tomorrowIso())}
                            >
                              选择明天
                            </button>
                            <button
                              id="booking-date-saturday"
                              type="button"
                              className="btn btn-ghost btn-small"
                              onClick={() => update('date', nextSaturdayIso())}
                            >
                              选择本周六
                            </button>
                          </div>
                        </>
                      )}
                    </FormField>

                    <FormField id="booking-slot" label="时间段" required error={errorOf('booking-slot')}>
                      {(aria) => (
                        <select
                          className="select"
                          value={values.slot}
                          onChange={(event) => update('slot', event.target.value)}
                          {...aria}
                        >
                          <option value="">请选择时间段</option>
                          {slotOptions.map((slot) => (
                            <option key={slot} value={slot}>{slot}</option>
                          ))}
                        </select>
                      )}
                    </FormField>

                    <FormField
                      id="booking-party"
                      label="参观人数"
                      hint="每场最多 20 人，超过请直接联系我们。"
                      required
                      error={errorOf('booking-party')}
                    >
                      {(aria) => (
                        <input
                          className="input"
                          type="number"
                          min={1}
                          max={20}
                          step={1}
                          value={values.party}
                          onChange={(event) => update('party', event.target.value)}
                          {...aria}
                        />
                      )}
                    </FormField>

                    <FormGroup
                      id="booking-interests"
                      legend="关注方向"
                      hint="可多选，我们会据此安排导览重点。"
                      full
                    >
                      <div className="check-grid">
                        {interestOptions.map((interest, index) => (
                          <div className="check-row" key={interest}>
                            <input
                              id={`booking-interest-${index}`}
                              type="checkbox"
                              checked={values.interests.includes(interest)}
                              onChange={() => toggleInterest(interest)}
                            />
                            <label htmlFor={`booking-interest-${index}`}>{interest}</label>
                          </div>
                        ))}
                      </div>
                    </FormGroup>

                    <FormField
                      id="booking-notes"
                      label="备注"
                      hint="可填写同行人、无障碍协助需求或想重点了解的内容，最多 300 字。"
                      full
                    >
                      {(aria) => (
                        <textarea
                          className="textarea"
                          rows={4}
                          maxLength={300}
                          value={values.notes}
                          onChange={(event) => update('notes', event.target.value)}
                          {...aria}
                        />
                      )}
                    </FormField>

                    <div className="field field--full">
                      <div className="consent-row">
                        <input
                          id="booking-consent"
                          type="checkbox"
                          checked={values.consent}
                          onChange={(event) => update('consent', event.target.checked)}
                          aria-describedby={errorOf('booking-consent') ? 'booking-consent-error' : undefined}
                          aria-invalid={errorOf('booking-consent') ? true : undefined}
                          aria-required="true"
                        />
                        <label htmlFor="booking-consent">
                          我已阅读并同意隐私说明，同意空间运营团队通过电话或邮件与我联系。
                          <span className="req-mark" aria-hidden="true">*</span>
                          <span className="sr-only">（必填）</span>
                        </label>
                      </div>
                      {errorOf('booking-consent') ? (
                        <p className="field-error" id="booking-consent-error">{errorOf('booking-consent')}</p>
                      ) : null}
                    </div>

                    <div className="form-actions">
                      <Button
                        id="booking-submit"
                        className="btn btn-primary"
                        type="submit"
                        loading={status === 'submitting'}
                        disabled={status === 'submitting'}
                      >
                        {status === 'submitting' ? '提交中' : '提交预约'}
                      </Button>
                      <p className="form-status-note">提交后可在 1 个工作日内收到确认电话。</p>
                    </div>
                  </div>
                </form>
              )}
            </div>

            <aside className="aside-card" aria-labelledby="booking-aside-title">
              <h2 id="booking-aside-title">参观流程</h2>
              <ol>
                <li>前台签到，领取访客卡与空间手册。</li>
                <li>空间导览：办公区、会议室、活动场地与休息区。</li>
                <li>需求面谈：会员顾问介绍档位与档期，回答你的问题。</li>
              </ol>
              <h3>到访提示</h3>
              <ul>
                <li>建议提前 5 分钟到达，导览准时开始。</li>
                <li>一层入口设有坡道，电梯可达全部楼层。</li>
                <li>如需无障碍协助，请在备注中说明。</li>
              </ul>
              <p className="muted">已经了解空间？可直接<Link to="/apply">提交入会申请</Link>。</p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}