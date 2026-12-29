import test from 'node:test';
import assert from 'node:assert/strict';
import { content, links } from '../content.ts';

test('both languages have the same ordered chapters', () => {
  const ids = ['engineering', 'em', 'pm', 'ai', 'knowledge', 'impact', 'beyond'];
  for (const language of ['pl', 'en']) {
    assert.deepEqual(content[language].map(chapter => chapter.id), ids);
    for (const chapter of content[language]) {
      assert.ok(chapter.title.trim());
      assert.ok(chapter.body.trim());
      assert.ok(chapter.story.split('\n\n').length >= 2);
    }
  }
});

test('contact links use the expected schemes', () => {
  assert.match(links.linkedin, /^https:\/\/www\.linkedin\.com\//);
  assert.match(links.github, /^https:\/\/github\.com\//);
  assert.match(links.email, /^mailto:[^@]+@[^@]+$/);
});
