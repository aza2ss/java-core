import test from 'node:test';
import assert from 'node:assert/strict';
import { readingDepth } from '../reading-depth-runtime.mjs';

test('starter arithmetic and the JVM do not require the next module', () => {
  for (const lang of ['ru', 'kk', 'en']) {
    const [intro, input] = readingDepth.start.map(blocks => blocks.map(b => b.text[lang]).join(' '));
    for (const term of ['JDK', 'JRE', 'JVM', 'javac', 'public', 'class', 'static', 'void', 'main', 'String[] args', 'println', 'int', '=']) {
      assert.ok(intro.includes(term), lang + ' introduction: ' + term);
    }
    for (const term of ['17 / 5', '17 % 5', '-17 % 5', 'Scanner', 'ArithmeticException']) {
      assert.ok(input.includes(term), lang + ' input and arithmetic: ' + term);
    }
    assert.ok(input.indexOf('Scanner') < input.indexOf('17 / 5'));
  }
});
