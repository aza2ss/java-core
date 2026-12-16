import assert from 'node:assert/strict';
import test from 'node:test';
import { workbook } from '../workbook.mjs';
import { readingDepth } from '../reading-depth-runtime.mjs';

test('each Level 0 lesson has substantive inline reading in all three languages', () => {
  assert.deepEqual(Object.keys(readingDepth).sort(), Object.keys(workbook).sort());
  let lessons = 0;
  for (const [id, entries] of Object.entries(readingDepth)) {
    assert.equal(entries.length, workbook[id].length, id);
    entries.forEach((blocks, i) => {
      const label = id + '/' + (i + 1);
      assert.ok(blocks.length >= 3, label + ' must have three inline sections');
      for (const lang of ['ru','kk','en']) {
        for (const block of blocks) {
          assert.ok(block.title[lang]?.trim(), label + ' title ' + lang);
          assert.ok(block.text[lang]?.trim(), label + ' text ' + lang);
        }
        const words = blocks.map(b => b.text[lang]).join(' ').trim().split(/\s+/u).length;
        assert.ok(words >= 120, label + ' / ' + lang + ': only ' + words + ' words');
      }
      for (const block of blocks) {
        if (block.code !== undefined) assert.ok(typeof block.code === 'string' && block.code.trim(), label);
      }
      lessons++;
    });
  }
  assert.equal(lessons, 21);
});
