import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from 'tdesign-react';
import { PageHeader } from '../components/PageHeader';
import { FormField, FormGroup } from '../components/FormField';
import { ErrorSummary, type FieldError } from '../components/ErrorSummary';
import { SuccessPanel } from '../components/SuccessPanel';
import { submitApplication } from '../api/mock';

type ApplicationValues = {
  company: string;
  contact: string;
  role: string;
  email: string;
  phone: string;
  tier: string;
  fields: string[];
  intro: string;
  consent: boolean;
};

const initialValues: ApplicationValues = {
  company: '',
  contact: '',
  role: '',
  email: '',
  phone: '',
  tier: '',
  fields: [],
  intro: '',
  consent: false,
};

const tierOptions = [
  { value: 'shared', label: '共享会员 · 1,280 元 / 月' },
  { value: 'business', label: '企业会员 · 4,800 元 / 月' },
  { value: 'partner', label: '伙伴会员 · 12,000 元 / 月' },
];

const fieldOptions = ['供应链协同', '品牌与内容', '政策与申报', '投融资对接', '人才与组织', '出海服务'];

function validate(values: ApplicationValues): FieldError[] {
  const errors: FieldError[] = [];
  const add = (id: string, label: string, message: string) => {
    errors.push({ id, label, message });
  };

  if (!values.company.trim()) {
    add('apply-company', '公司名称', '请填写公司名称');
  }
  if (!values.contact.trim()) {
    add('apply-contact', '联系人', '请填写联系人姓名');
  }
  if (!values.role.trim()) {
    add('apply-role', '职位', '请填写职位');
  }
  if (!values.email.trim()) {
    add('apply-email', '邮箱', '请填写邮箱');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    add('apply-email', '邮箱', '邮箱格式不正确');
  }
  if (!values.phone.trim()) {
    add('apply-phone', '手机号', '请填写手机号');
  } else if (!/^1[3-9]\d{9}$/.test(values.phone.trim())) {
    add('apply-phone', '手机号', '请填写 11 位手机号');
  }
  if (!values.tier) {
    add('apply-tier', '会员类型', '请选择会员类型');
  }
  if (values.fields.length === 0) {
    add('apply-fields', '关注领域', '请至少选择一个关注领域');
  }
  if (!values.intro.trim()) {
    add('apply-intro', '企业简介', '请填写企业简介');
  } else if (values.intro.trim().length < 10) {
    add('apply-intro', '企业简介', '企业简介不少于 10 个字');
  }
  if (!values.consent) {
    add('apply-consent', '隐私说明', '请勾选同意隐私说明');
  }

  return errors;
}

export function ApplyPage() {
  const [values, setValues] = useState<ApplicationValues>(initialValues);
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

  const update = <K extends keyof ApplicationValues>(key: K, value: ApplicationValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const toggleField = (field: string) => {
    setValues((current) => ({
      ...current,
      fields: current.fields.includes(field)
        ? current.fields.filter((item) => item !== field)
        : [...current.fields, field],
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
    const result = await submitApplication(values);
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
        eyebrow="入会申请"
        title="入会申请"
        description="填写企业与联系人信息，会员顾问会在 2 个工作日内联系确认。提交不等于入会，审核通过后才会签署会员协议。"
      />

      <section className="section" aria-labelledby="apply-form-title">
        <div className="container">
          <div className="form-layout">
            <div>
              {status === 'success' && reference ? (
                <SuccessPanel
                  id="apply-status"
                  title="入会申请已提交"
                  reference={reference}
                  panelRef={successRef}
                >
                  <p>
                    我们已收到 {values.company} 的入会申请，联系人为 {values.contact}。
                    会员顾问会在 2 个工作日内通过 {values.email} 或 {values.phone} 与你联系。
                  </p>
                  <p className="form-status-note">
                    演示环境：本次提交仅写入浏览器内存，未发送到任何服务器。
                  </p>
                  <p>
                    <Button className="btn btn-ghost" onClick={resetForm}>再提交一次</Button>
                  </p>
                </SuccessPanel>
              ) : (
                <form className="form-card" onSubmit={handleSubmit} noValidate aria-labelledby="apply-form-title">
                  <h2 id="apply-form-title">企业与联系人信息</h2>
                  <p className="form-status-note">
                    带 <span aria-hidden="true">*</span><span className="sr-only">星号</span> 的为必填项。
                    演示环境：提交仅保存在浏览器内存中。
                  </p>

                  <ErrorSummary errors={errors} summaryRef={summaryRef} />

                  <div className="form-grid">
                    <FormField id="apply-company" label="公司名称" required error={errorOf('apply-company')}>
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

                    <FormField id="apply-contact" label="联系人" required error={errorOf('apply-contact')}>
                      {(aria) => (
                        <input
                          className="input"
                          type="text"
                          autoComplete="name"
                          value={values.contact}
                          onChange={(event) => update('contact', event.target.value)}
                          {...aria}
                        />
                      )}
                    </FormField>

                    <FormField id="apply-role" label="职位" required error={errorOf('apply-role')}>
                      {(aria) => (
                        <input
                          className="input"
                          type="text"
                          autoComplete="organization-title"
                          value={values.role}
                          onChange={(event) => update('role', event.target.value)}
                          {...aria}
                        />
                      )}
                    </FormField>

                    <FormField id="apply-phone" label="手机号" required error={errorOf('apply-phone')}>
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

                    <FormField id="apply-email" label="邮箱" required error={errorOf('apply-email')}>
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

                    <FormGroup
                      id="apply-tier"
                      legend="会员类型"
                      hint="可先选择意向档位，顾问会结合团队规模给出建议。"
                      required
                      error={errorOf('apply-tier')}
                      full
                    >
                      <div className="check-grid">
                        {tierOptions.map((option) => (
                          <div className="check-row" key={option.value}>
                            <input
                              id={`apply-tier-${option.value}`}
                              type="radio"
                              name="tier"
                              value={option.value}
                              checked={values.tier === option.value}
                              onChange={() => update('tier', option.value)}
                              aria-describedby={errorOf('apply-tier') ? 'apply-tier-error' : undefined}
                              aria-invalid={errorOf('apply-tier') ? true : undefined}
                            />
                            <label htmlFor={`apply-tier-${option.value}`}>{option.label}</label>
                          </div>
                        ))}
                      </div>
                    </FormGroup>

                    <FormGroup
                      id="apply-fields"
                      legend="关注领域"
                      hint="可多选，我们会据此安排对应的资源顾问。"
                      required
                      error={errorOf('apply-fields')}
                      full
                    >
                      <div className="check-grid">
                        {fieldOptions.map((field, index) => (
                          <div className="check-row" key={field}>
                            <input
                              id={`apply-field-${index}`}
                              type="checkbox"
                              checked={values.fields.includes(field)}
                              onChange={() => toggleField(field)}
                              aria-describedby={errorOf('apply-fields') ? 'apply-fields-error' : undefined}
                              aria-invalid={errorOf('apply-fields') ? true : undefined}
                            />
                            <label htmlFor={`apply-field-${index}`}>{field}</label>
                          </div>
                        ))}
                      </div>
                    </FormGroup>

                    <FormField
                      id="apply-intro"
                      label="企业简介"
                      hint="包括主营业务、团队规模与希望获得的资源，不少于 10 个字。"
                      required
                      full
                      error={errorOf('apply-intro')}
                    >
                      {(aria) => (
                        <textarea
                          className="textarea"
                          rows={5}
                          value={values.intro}
                          onChange={(event) => update('intro', event.target.value)}
                          {...aria}
                        />
                      )}
                    </FormField>

                    <div className="field field--full">
                      <div className="consent-row">
                        <input
                          id="apply-consent"
                          type="checkbox"
                          checked={values.consent}
                          onChange={(event) => update('consent', event.target.checked)}
                          aria-describedby={errorOf('apply-consent') ? 'apply-consent-error' : undefined}
                          aria-invalid={errorOf('apply-consent') ? true : undefined}
                          aria-required="true"
                        />
                        <label htmlFor="apply-consent">
                          我已阅读并同意隐私说明，同意空间运营团队就入会申请与我联系。
                          <span className="req-mark" aria-hidden="true">*</span>
                          <span className="sr-only">（必填）</span>
                        </label>
                      </div>
                      {errorOf('apply-consent') ? (
                        <p className="field-error" id="apply-consent-error">{errorOf('apply-consent')}</p>
                      ) : null}
                    </div>

                    <div className="form-actions">
                      <Button
                        id="apply-submit"
                        className="btn btn-primary"
                        type="submit"
                        loading={status === 'submitting'}
                        disabled={status === 'submitting'}
                      >
                        {status === 'submitting' ? '提交中' : '提交申请'}
                      </Button>
                      <p className="form-status-note">提交后 2 个工作日内会有顾问联系。</p>
                    </div>
                  </div>
                </form>
              )}
            </div>

            <aside className="aside-card" aria-labelledby="apply-aside-title">
              <h2 id="apply-aside-title">入会条件</h2>
              <ul>
                <li>依法注册、经营满 6 个月的企业或机构。</li>
                <li>有固定的业务方向，愿意参与空间内的协作。</li>
                <li>接受会员协议中的访客、安全与噪音约定。</li>
              </ul>
              <h3>审核流程</h3>
              <ol>
                <li>资料初审：2 个工作日内确认信息完整。</li>
                <li>顾问面谈：了解团队规模与空间需求。</li>
                <li>签约入驻：审核通过后签署协议并开通门禁。</li>
              </ol>
              <p className="muted">还没来过？建议先<Link to="/booking">预约参观</Link>，再提交申请。</p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}