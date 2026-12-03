import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { siteRoutes } from '../data/routes';

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

function headingLevels(container: HTMLElement): number[] {
  return Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((heading) =>
    Number(heading.tagName.slice(1)),
  );
}

describe('页面结构', () => {
  it.each(siteRoutes)('$path（$label）有唯一 h1、地标与连续标题层级', ({ path }) => {
    const { container } = renderRoute(path);

    expect(container.querySelectorAll('h1')).toHaveLength(1);
    expect(container.querySelector('header')).toBeInTheDocument();
    expect(container.querySelector('nav[aria-label="主导航"]')).toBeInTheDocument();
    expect(container.querySelector('footer')).toBeInTheDocument();

    const main = container.querySelector('main#main-content');
    expect(main).toBeInTheDocument();
    expect(main).toHaveAttribute('tabindex', '-1');

    const levels = headingLevels(container);
    expect(levels[0]).toBe(1);
    let previous = 1;
    for (const level of levels) {
      expect(level - previous).toBeLessThanOrEqual(1);
      previous = level;
    }

    const ids = Array.from(container.querySelectorAll('[id]')).map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);

    const images = Array.from(container.querySelectorAll('img'));
    for (const image of images) {
      expect(image).toHaveAttribute('alt');
    }
  });

  it('首个可聚焦元素是跳转链接，且指向 main', () => {
    renderRoute('/');

    const focusables = Array.from(
      document.querySelectorAll<HTMLElement>(
        'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    );
    const skipLink = document.querySelector<HTMLAnchorElement>('a.skip-link');

    expect(skipLink).not.toBeNull();
    expect(focusables[0]).toBe(skipLink);
    expect(skipLink).toHaveAttribute('href', '#main-content');
    expect(skipLink).toHaveTextContent('跳到主要内容');
  });

  it('按 Tab 后跳转链接可见，回车后焦点进入 main', async () => {
    const user = userEvent.setup();
    renderRoute('/');

    await user.tab();
    const skipLink = screen.getByRole('link', { name: '跳到主要内容' });
    expect(skipLink).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(document.getElementById('main-content')).toHaveFocus();
  });
});
