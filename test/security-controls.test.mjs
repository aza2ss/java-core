import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {image} from '../runner.mjs';

test('Java runner uses an immutable Temurin image',()=>{
  assert.match(image,/^eclipse-temurin@sha256:[a-f0-9]{64}$/);
});

test('HTTP responses enforce CSP and nosniff on pages, assets and errors',{timeout:15000},async t=>{
  const server=spawn(process.execPath,[fileURLToPath(new URL('../server.mjs',import.meta.url))],{
    env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit'],windowsHide:true
  });
  const closed=once(server,'close');
  t.after(async()=>{server.kill();await closed;});
  const lines=createInterface({input:server.stdout});
  const [line]=await once(lines,'line',{signal:AbortSignal.timeout(8000)});
  const base=line.match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  for(const [path,status,options] of [
    ['/',200],['/app.mjs',200],['/missing',404],
    ...['bootstrap','router','state','registry'].map(name=>['/src/app/'+name+'.mjs',200]),
    ...['html','java-lab','backup-panel','level-controls'].map(name=>['/src/components/'+name+'.mjs',200]),
    ...['/src/content/registry.mjs','/src/content/validate.mjs','/server/cases/targeted-practice.mjs','/server/contracts/targeted-practice.mjs'].map(path=>[path,404]),
    ['/api/run',403,{method:'POST',body:'{}'}],
    ['/api/check',400,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}]
  ]){
    const response=await fetch(base+path,options);
    await response.arrayBuffer();
    assert.equal(response.status,status,path);
    assert.equal(response.headers.get('x-content-type-options'),'nosniff',path);
    assert.equal(response.headers.get('content-security-policy'),
      "default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'",path);
  }
});
