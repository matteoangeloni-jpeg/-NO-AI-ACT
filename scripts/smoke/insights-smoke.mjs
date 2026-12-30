import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

const port=4215,url=`http://127.0.0.1:${port}`,password=randomBytes(24).toString('base64url');
const output=new URL('./out/player-insights/',import.meta.url);await mkdir(output,{recursive:true});
const server=spawn(process.execPath,['--import','tsx','analytics/local-server.ts'],{cwd:process.cwd(),env:{...process.env,INSIGHTS_PORT:String(port),INSIGHTS_TEST_PASSWORD:password},stdio:['ignore','pipe','pipe']});
let logs='';server.stdout.on('data',c=>logs+=c);server.stderr.on('data',c=>logs+=c);let browser;
const errors=[],external=[];
try{
  const deadline=Date.now()+30000;while(true){try{if((await fetch(url)).status===200)break}catch{}if(Date.now()>deadline)throw new Error(`Server unavailable: ${logs}`);await new Promise(r=>setTimeout(r,100))}
  for(const path of ['/dashboard.js','/dashboard.css','/api/stats','/api/export.csv'])assert.equal((await fetch(url+path)).status,401);
  browser=await chromium.launch();const context=await browser.newContext({reducedMotion:'reduce'});
  await context.route('**/*',route=>{if(new URL(route.request().url()).origin!==url){external.push(route.request().url());return route.abort()}return route.continue()});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
  await page.locator('#password').fill(password);await page.getByRole('button',{name:'Accedi',exact:true}).click();
  await page.locator('#status').filter({hasText:'Aggiornato'}).waitFor();assert.match(await page.locator('#classification').innerText(),/SINTETICI/);
  const auth={Authorization:`Basic ${Buffer.from(`reviewer:${password}`).toString('base64')}`};
  const source=await(await fetch(url+'/api/stats',{headers:auth})).json();const sum=e=>source.rows.filter(r=>r.event===e).reduce((n,r)=>n+r.count,0);
  const metrics=await page.locator('#overview-kpis .metric strong').allTextContents();
  assert.equal(Number(metrics[0].replace(/\./g,'')),sum('game_started'));assert.equal(Number(metrics[1].replace(/\./g,'')),sum('game_resumed'));
  for(const id of ['overview','first-run','friction','case-performance','decision-quality','educational-insights','devices','technical-quality'])assert.equal(await page.locator(`#${id}`).count(),1);
  // TEL-01: i due riquadri nuovi devono disegnarsi, e l'imbuto deve distinguere
  // un gradino assente da uno a zero — il motivo per cui esistono.
  assert.ok(await page.locator('#ftue-funnel table tbody tr').count()>0,'FTUE funnel empty');
  assert.ok(await page.locator('#friction-table table tbody tr').count()>0,'friction table empty');
  assert.match(await page.locator('#ftue-funnel').innerText(),/Aperture/,'FTUE funnel without steps');
  for(const id of ['ftue-time','audience-profile','bounce-phase','difficulty-profile'])assert.ok(await page.locator(`#${id} .bar-row`).count()>0,`distribution missing: ${id}`);
  // I due eventi che prima non emetteva nessuno devono arrivare fino al riquadro.
  for(const id of ['technical-errors','accessibility-settings'])assert.ok(await page.locator(`#${id} .bar-row`).count()>0,`technical distribution missing: ${id}`);
  // DIS-01: la sezione dispositivi deve disegnare le quattro distribuzioni.
  for(const id of ['device-class','device-os','device-browser','device-country'])assert.ok(await page.locator(`#${id} .bar-row`).count()>0,`device distribution missing: ${id}`);
  assert.match(await page.locator('#device-kpis .metric strong').first().innerText(),/[0-9]/,'device KPI missing');
  assert.ok(await page.locator('#evidence-quality .bar-row').count()>0,'schema v2 evidence distribution missing');
  assert.ok(await page.locator('#classification-pair .bar-row').count()>0,'schema v2 classification matrix missing');
  for(const viewport of [{width:360,height:800},{width:390,height:844},{width:768,height:1024},{width:1280,height:720},{width:1920,height:1080}]){
    await page.setViewportSize(viewport);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,`overflow ${viewport.width}`);
  }
  const cases=await page.locator('#filters select[name=caseId] option').allTextContents();assert.ok(cases.length>2);await page.locator('#filters select[name=caseId]').selectOption({index:1});
  await page.locator('#filters button[type=submit]').click();await page.locator('#status').filter({hasText:'Aggiornato'}).waitFor();assert.ok(await page.locator('#evidence-quality .bar-row').count()>0);
  const csvURL=await page.locator('#export').getAttribute('href');const exported=await fetch(url+csvURL,{headers:auth});assert.equal(exported.status,200);assert.match(await exported.text(),/classification,day_utc,game_version/);
  // TEL-01 · la dashboard ha due form con gli stessi nomi di campo — i filtri
  // del registro consensuale e quelli dello storico aggregato — e il selettore
  // globale ne trovava due, fermando lo smoke qui prima di arrivare alle
  // sezioni. Il campo va cercato dentro il form dei filtri aggregati.
  const from=await page.locator('#filters input[name=from]').inputValue(),to=await page.locator('#filters input[name=to]').inputValue();
  const rich=await fetch(url+`/api/export/decision-evidence.csv?from=${from}&to=${to}`,{headers:auth});assert.equal(rich.status,200);assert.match(await rich.text(),/telemetry_schema_version/);
  assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
  await writeFile(new URL('results.json',output),JSON.stringify({classification:'synthetic',sections:8,viewports:5,externalRequests:0,schema:2},null,2));
  console.log('Player Insights v2 PASS: login, eight sections (first run and friction included), filters, aggregate + scientific CSV, responsive layout and no external requests.');
}finally{await browser?.close();server.kill();if(server.exitCode===null)await new Promise(r=>server.once('exit',r))}
