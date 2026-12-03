import type { MouseEvent } from 'react';

export function SkipLink() {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const main = document.getElementById('main-content');
    if (!main) {
      return;
    }
    event.preventDefault();
    main.focus();
    main.scrollIntoView({ block: 'start' });
  };

  return (
    <a className="skip-link" href="#main-content" onClick={handleClick}>
      跳到主要内容
    </a>
  );
}
