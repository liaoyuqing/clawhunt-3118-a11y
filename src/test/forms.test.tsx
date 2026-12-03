import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '../App';

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

function futureDate(daysAhead: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

describe('预约参观表单', () => {
  it('空表单提交时用 role=alert 汇总错误并聚焦，字段通过 aria-describedby 关联错误', async () => {
    const user = userEvent.setup();
    const { container } = renderRoute('/booking');

    await user.click(screen.getByRole('button', { name: '提交预约' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('请检查以下');
    expect(alert).toHaveFocus();

    const nameInput = container.querySelector<HTMLInputElement>('#booking-name');
    expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    expect(nameInput?.getAttribute('aria-describedby')).toContain('booking-name-error');
    expect(container.querySelector('#booking-name-error')).toHaveTextContent('请填写姓名');

    const consent = container.querySelector<HTMLInputElement>('#booking-consent');
    expect(consent?.getAttribute('aria-describedby')).toContain('booking-consent-error');
  });

  it('填写有效信息后提交，状态区域播报受理编号', async () => {
    const user = userEvent.setup();
    const { container } = renderRoute('/booking');

    await user.type(screen.getByRole('textbox', { name: /^姓名/ }), '林知远');
    await user.type(screen.getByRole('textbox', { name: /^公司名称/ }), '示例智能科技');
    await user.type(screen.getByRole('textbox', { name: /^手机号/ }), '13800000000');
    await user.type(screen.getByRole('textbox', { name: /^邮箱/ }), 'lin.zhiyuan@example.com');

    const dateInput = container.querySelector<HTMLInputElement>('#booking-date');
    expect(dateInput).not.toBeNull();
    fireEvent.change(dateInput as HTMLInputElement, { target: { value: futureDate(3) } });

    await user.selectOptions(screen.getByRole('combobox', { name: /^时间段/ }), '14:00 - 15:00');
    await user.clear(screen.getByRole('spinbutton', { name: /^参观人数/ }));
    await user.type(screen.getByLabelText(/参观人数/), '3');
    await user.click(screen.getByLabelText(/我已阅读并同意隐私说明/));

    await user.click(screen.getByRole('button', { name: '提交预约' }));

    const status = await screen.findByRole('status', {}, { timeout: 4000 });
    expect(status).toHaveTextContent('预约已提交');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveFocus();
    expect(container.textContent).toMatch(/BK-2026-\d{4}/);
  });

  it('每个输入控件都有关联 label', () => {
    const { container } = renderRoute('/booking');
    const controls = Array.from(container.querySelectorAll<HTMLElement>('input, select, textarea'));
    expect(controls.length).toBeGreaterThan(0);

    for (const control of controls) {
      const id = control.getAttribute('id');
      expect(id).toBeTruthy();
      const label = container.querySelector(`label[for="${id}"]`);
      expect(label).not.toBeNull();
    }
  });
});

describe('入会申请表单', () => {
  it('未选会员类型与关注领域时给出关联错误', async () => {
    const user = userEvent.setup();
    const { container } = renderRoute('/apply');

    await user.click(screen.getByRole('button', { name: '提交申请' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('会员类型');
    expect(alert).toHaveTextContent('关注领域');
    expect(alert).toHaveFocus();

    const tierGroup = container.querySelector('fieldset[aria-describedby]');
    expect(tierGroup?.getAttribute('aria-describedby')).toContain('apply-tier-error');
    expect(container.querySelector('#apply-tier-error')).toHaveTextContent('请选择会员类型');
  });

  it('选择单选项与复选项后提交，状态区域播报受理编号', async () => {
    const user = userEvent.setup();
    const { container } = renderRoute('/apply');

    await user.type(screen.getByLabelText(/公司名称/), '示例供应链管理');
    await user.type(screen.getByRole('textbox', { name: /^联系人/ }), '周予安');
    await user.type(screen.getByRole('textbox', { name: /^职位/ }), '运营负责人');
    await user.type(screen.getByLabelText(/手机号/), '13900000000');
    await user.type(screen.getByLabelText(/邮箱/), 'zhou.yuan@example.com');
    await user.click(screen.getByLabelText(/企业会员/));
    await user.click(screen.getByLabelText(/供应链协同/));
    await user.type(
      screen.getByRole('textbox', { name: /^企业简介/ }),
      '我们为制造企业提供零部件采购与库存协同服务，希望对接长三角的装备制造客户。',
    );
    await user.click(screen.getByLabelText(/我已阅读并同意隐私说明/));

    await user.click(screen.getByRole('button', { name: '提交申请' }));

    const status = await screen.findByRole('status', {}, { timeout: 4000 });
    expect(status).toHaveTextContent('入会申请已提交');
    expect(status).toHaveFocus();
    expect(container.textContent).toMatch(/AP-2026-\d{4}/);
  });
});