import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prefersMarkdown } from './markdown.ts';

test('Markdown needs an explicit preference over HTML', () => {
  for (const accept of [undefined, '*/*', 'text/*', 'text/html,text/markdown', 'text/markdown;q=0', '*/*,text/markdown;q=0.1'])
    assert.equal(prefersMarkdown(accept), false, accept);
  for (const accept of ['text/markdown', 'text/markdown,text/html;q=0.5', 'text/markdown, */*;q=0.1'])
    assert.equal(prefersMarkdown(accept), true, accept);
});
