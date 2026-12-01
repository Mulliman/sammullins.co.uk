import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatViolations } from './a11y/axe-helpers.mjs';

test('formatViolations includes fg/bg hex, contrast ratio and page theme diagnostics for color-contrast', () => {
  const violations = [
    {
      id: 'color-contrast',
      help: 'Elements must meet minimum color contrast ratio thresholds',
      nodes: [
        {
          target: ['.prose:nth-child(4) > ul > li:nth-child(2) > ul > li:nth-child(1)'],
          any: [
            {
              data: {
                fgColor: '#4d4d4d',
                bgColor: '#121212',
                contrastRatio: 2.39,
                expectedContrastRatio: '4.5:1',
              },
            },
          ],
          all: [],
          none: [],
        },
      ],
    },
  ];
  const diagnostics = {
    theme: 'dark',
    pageTheme: 'xstatic',
    bodyBg: 'rgb(18, 18, 18)',
    bodyColor: 'rgb(207, 207, 207)',
    fonts: 'loaded',
  };

  const [line] = formatViolations('/style-guide/elements/', violations, diagnostics);
  assert.match(line, /\/style-guide\/elements\/ \[color-contrast\]/);
  assert.match(line, /fg=#4d4d4d bg=#121212 ratio=2\.39 expected=4\.5:1/);
  assert.match(
    line,
    /\[html data-theme=dark data-page-theme=xstatic; body=rgb\(207, 207, 207\) on rgb\(18, 18, 18\); fonts=loaded\]/,
  );
});

test('formatViolations falls back to failureSummary for non-contrast violations', () => {
  const violations = [
    {
      id: 'image-alt',
      help: 'Images must have alternative text',
      nodes: [
        {
          target: ['img.hero'],
          failureSummary: 'Fix any of the following:\n  Element does not have an alt attribute',
          any: [],
          all: [],
          none: [],
        },
      ],
    },
  ];

  const [line] = formatViolations('/about/', violations);
  assert.equal(
    line,
    '/about/ [image-alt] Images must have alternative text (1) e.g. img.hero (Fix any of the following: Element does not have an alt attribute)',
  );
});
