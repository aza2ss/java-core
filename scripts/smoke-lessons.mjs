import assert from 'node:assert/strict';
import { workbookDepth } from '../workbook.mjs';
import { ready, runJava } from '../runner.mjs';

// Course snippets are intentionally shown in context. Wrap each in the class
// or statement block where a beginner is told to place it, then run on Java 21.
const code = (id, index) => workbookDepth[id][index][6];
const declarations = [
  ...workbookDepth.methods.map(x => x[6]),
  'static ' + code('oop', 0).split('\n')[0],
  code('oop', 2).replace('\nclass Pickup', '\nstatic class Pickup')
].join('\n');
const statements = [
  ...workbookDepth.start.map(x => x[6]),
  'System.out.println(id + ":" + label);',
  ...workbookDepth.flow.map(x => x[6]),
  'int[] raw = {6}; resetFirst(raw); System.out.println(square(7) + ":" + raw[0] + ":" + twice("X"));',
  ...workbookDepth.arrays.slice(0, 2).map(x => x[6]),
  'System.out.println(best);',
  workbookDepth.arrays[2][6],
  'Lamp aLamp = new Lamp(); Lamp bLamp = new Lamp(); aLamp.on = true; System.out.println(bLamp.on);',
  'int temperature = 20, next = 32; ' + code('oop', 1) + ' System.out.println(temperature);',
  'Fee fee = new Pickup(); System.out.println(fee.cost());',
  ...workbookDepth.collections.map(x => x[6]),
  'System.out.println(unique); System.out.println(counts.get("A"));'
];
// Isolate only the independent illustrative fragments that declare local names.
const body = [
  statements.slice(0,4).join('\n'),
  ...statements.slice(4,9).map(s => '{\n'+s+'\n}'),
  statements.slice(9,12).join('\n'),
  ...statements.slice(12).map((s,i) => i < 4 ? '{\n'+s+'\n}' : s)
].join('\n');
const source = 'import java.util.*;\npublic class Main {\n' + declarations +
  '\npublic static void main(String[] args) {\n' + body + '\n}\n}';
assert.ok(await ready(), 'Start Docker Desktop and run node scripts/pull-java.mjs.');
const result = await runJava(source, '42\nLibrary card\n');
assert.equal(result.status, 'ok', result.stderr);
assert.equal(result.stdout.trim(), [
  'Java 21','12','42:Library card','2500000000','10','0:0','0:1','1:0','1:1',
  '49:0:XX','av','-4','false','20','0','INVALID','[B, A]','1'
].join('\n'));
console.log('19 Java theory fragments compile together and produce the expected classroom outputs.');


const { readingByModule } = await import('../reading-runtime.mjs');
const oopExpected = ['true\nfalse\ntrue','true\nfalse\n28','0\n650'];
for (const [index, lesson] of readingByModule.oop.entries()) {
  const oop = await runJava(lesson.code,'');
  assert.equal(oop.status, 'ok', oop.stderr);
  assert.equal(oop.stdout.trim(), oopExpected[index]);
}
console.log('Three full OOP walkthrough programs match the lesson outputs.');
