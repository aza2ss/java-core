import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extensionLessons } from '../content/extension/lessons.mjs';
import { runJava } from '../runner.mjs';

test('Java Core extension: independent trilingual chapters with checks and sources', () => {
  assert.equal(extensionLessons.length, 8);
  assert.equal(new Set(extensionLessons.map(l => l.id)).size, extensionLessons.length);
  for (const lesson of extensionLessons) {
    const { id, title, goal, sections, practice, code, exampleOutput, question: q, sources } = lesson;
    assert.match(id, /^[a-z][a-z0-9-]+$/);
    assert.ok(sections.length >= 2, id);
    assert.match(code, /public class Main/);
    assert.ok(exampleOutput.trim(), id);
    assert.equal(q.options.length, 4);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, id);
    for (const lang of ['ru', 'kk', 'en']) {
      for (const field of [title, goal, ...sections.flatMap(s => [s.title, s.text]), practice,
          q.prompt, ...q.options, q.why]) {
        assert.ok(field[lang]?.trim(), id + ': ' + lang);
      }
      assert.equal(new Set(q.options.map(o => o[lang])).size, q.options.length);
      assert.ok(sections.every(s => s.text[lang].length >= 90), id + ': ' + lang);
    }
    assert.ok(sources.length, id);
    for (const source of sources) {
      assert.ok(source.title.trim());
      assert.match(source.url, /^https:\/\/(docs\.oracle\.com|dev\.java)\//);
    }
  }
});

if (process.env.CHECK_EXTENSION_JAVA === '1') {
  for (const lesson of extensionLessons) {
    test('Java 21 example: ' + lesson.id, async () => {
      const r = await runJava(lesson.code, '');
      assert.equal(r.status, 'ok', r.stderr);
      assert.equal(r.stdout.trimEnd(), lesson.exampleOutput);
    });
  }
}
