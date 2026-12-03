import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(process.cwd(), 'src/styles/global.css'), 'utf8');

function token(name: string): string {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match) {
    throw new Error(`token --${name} is missing`);
  }
  return match[1];
}

function channel(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const value = hex.replace('#', '');
  const red = parseInt(value.slice(0, 2), 16);
  const green = parseInt(value.slice(2, 4), 16);
  const blue = parseInt(value.slice(4, 6), 16);
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
}

function contrast(foreground: string, background: string): number {
  const first = luminance(foreground);
  const second = luminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

const pairs: Array<[string, string, number, string]> = [
  ['body-text', 'paper', 4.5, '正文文字与页面底色'],
  ['muted', 'paper', 4.5, '次要文字与页面底色'],
  ['muted', 'surface', 4.5, '次要文字与卡片底色'],
  ['ink', 'paper', 4.5, '标题与页面底色'],
  ['ink', 'surface', 4.5, '标题与卡片底色'],
  ['on-dark', 'header-bg', 4.5, '页头文字与页头底色'],
  ['on-dark-muted', 'header-bg', 4.5, '页头次要文字与页头底色'],
  ['on-dark', 'brand-dark', 4.5, '首屏文字与首屏底色'],
  ['accent', 'paper', 4.5, '强调文字与页面底色'],
  ['error', 'surface', 4.5, '错误文字与卡片底色'],
  ['success', 'success-soft', 4.5, '成功文字与成功底色'],
  ['focus-ring', 'paper', 3, '焦点描边与页面底色'],
  ['focus-ring', 'surface', 3, '焦点描边与卡片底色'],
  ['line-strong', 'surface', 3, '输入框边框与卡片底色'],
  ['white', 'brand', 4.5, '主按钮文字与按钮底色'],
];

describe('颜色对比度', () => {
  it.each(pairs)('--%s 与 --%s 的对比度不低于 %s:1（%s）', (foreground, background, minimum) => {
    const ratio = contrast(token(foreground), token(background));
    expect(ratio).toBeGreaterThanOrEqual(minimum);
  });

  it('页头焦点描边使用白色，与深色页头对比度不低于 3:1', () => {
    expect(contrast('#ffffff', token('header-bg'))).toBeGreaterThanOrEqual(3);
  });

  it('跳转链接的焦点样式包含可见位移与描边', () => {
    expect(css).toMatch(/\.skip-link:focus\s*\{[^}]*transform:\s*translateY\(0\)/);
    expect(css).toMatch(/\.skip-link:focus\s*\{[^}]*outline:\s*3px solid var\(--focus-ring\)/);
  });
});