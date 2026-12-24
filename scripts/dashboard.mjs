// Builds site/index.html from the Playwright JSON reports. No dependencies.
//   npm run dashboard
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const VERSION = { old: '4.3.2', new: '4.3.3' }
const REPO = process.env.GITHUB_REPOSITORY ? `https://github.com/${process.env.GITHUB_REPOSITORY}/blob/main/` : '../'
const json = path => JSON.parse(readFileSync(path, 'utf8'))
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// ---------- 1. Read the reports ----------

/** passed | bug (failed as expected) | failed | flaky | todo */
const outcome = t =>
  t.status === 'skipped' ? 'todo'
  : t.status === 'flaky' ? 'flaky'
  : t.status === 'unexpected' ? 'failed'
  : t.results.at(-1)?.status === 'failed' ? 'bug'
  : 'passed'

function readReport(target) {
  const path = `results/${target}.json`
  if (!existsSync(path)) return null
  const report = json(path)
  const tests = []
  const walk = suite => {
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests) {
        if (t.projectName === 'setup') continue
        tests.push({
          id: spec.title.match(/^(TC|AI)-\d+/)?.[0] ?? '',
          title: spec.title.replace(/ @\w+/g, ''),
          file: `tests/${spec.file}`,
          browser: t.projectName,
          outcome: outcome(t),
          ms: t.results.reduce((sum, r) => sum + r.duration, 0),
        })
      }
    suite.suites?.forEach(walk)
  }
  report.suites.forEach(walk)
  return { version: VERSION[target], date: report.stats.startTime, ms: Math.round(report.stats.duration), tests }
}

const stored = existsSync('docs/results.json') ? json('docs/results.json') : {}
const results = { old: readReport('old') ?? stored.old, new: readReport('new') ?? stored.new }
if (!results.old || !results.new) throw new Error('Run `npm run test:old` and `npm run test:new` first.')
writeFileSync('docs/results.json', JSON.stringify(results, null, 1) + '\n')

const catalog = json('docs/catalog.json')
const coverage = json('docs/coverage.json')
const count = (target, filter) => results[target].tests.filter(filter).length
const WORST = ['failed', 'flaky', 'bug', 'todo', 'passed']
const statusOf = (target, id) => {
  const found = results[target].tests.filter(t => t.id === id).map(t => t.outcome)
  return WORST.find(o => found.includes(o)) ?? 'missing'
}

// ---------- 2. Build the page ----------

const LABEL = { passed: 'Passed', bug: 'Bug caught', failed: 'Failed', flaky: 'Flaky', todo: 'To write', missing: 'Not run' }
const chip = o => `<span class="chip ${o}">${LABEL[o]}</span>`
const minutes = ms => `${Math.floor(ms / 60000)} min ${Math.round((ms % 60000) / 1000)} s`
const link = path => `<a href="${REPO}${path}">${esc(path)}</a>`

const pass = (target, title, note) => {
  const is = o => count(target, t => t.outcome === o)
  return `<article class="pass ${target}">
    <header><span>TREK</span><b>${VERSION[target]}</b><span>${title}</span></header>
    <div class="figures">
      <div><strong>${is('passed')}</strong><span>checks passed</span></div>
      <div class="hot"><strong>${new Set(results[target].tests.filter(t => t.outcome === 'bug').map(t => t.id)).size}</strong><span>bugs caught</span></div>
      <div><strong>${is('failed')}</strong><span>failed</span></div>
    </div>
    <footer>${note}<br>${minutes(results[target].ms)} on ${new Date(results[target].date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</footer>
  </article>`
}

const image = (id, target) => `docs/evidence/${id}-${target}.png`
const defect = ([id, title, severity, , url, actual, fixed]) => {
  const both = url && existsSync(image(id, 'old')) && existsSync(image(id, 'new'))
  const one = !url && existsSync(image(id, 'new'))
  const picture = both
    ? `<div class="compare" style="--cut:50%">
         <img src="img/${id}-new.png" alt="${id} in TREK 4.3.3" loading="lazy">
         <img class="before" src="img/${id}-old.png" alt="${id} in TREK 4.3.2" loading="lazy">
         <span class="tag left">4.3.2</span><span class="tag right">4.3.3</span>
         <input type="range" min="0" max="100" value="50" aria-label="Compare 4.3.2 with 4.3.3 for ${id}">
       </div>`
    : one ? `<div class="compare single"><img src="img/${id}-new.png" alt="${id}" loading="lazy"></div>` : ''
  return `<article class="defect">
    <div class="text">
      <p class="id">${id} <span class="sev">${severity}</span></p>
      <h3>${esc(title)}</h3>
      <dl><dt>${url ? 'In 4.3.2' : 'What happens'}</dt><dd class="bad">${esc(actual)}</dd>
      <dt>${url ? 'In 4.3.3' : 'Status'}</dt><dd class="${url ? 'good' : ''}">${esc(fixed)}</dd></dl>
      <p class="source">${url ? `Reported upstream: <a href="${url}">#${url.split('/').pop()}</a>. ` : 'Found by us. '}${link(`docs/defects/${id}.md`)}</p>
    </div>${picture}
  </article>`
}

const browsers = [...new Set([...results.old.tests, ...results.new.tests].map(t => t.browser))]
const matrix = browsers.map(b => `<tr><th scope="row">${b}</th>${['old', 'new'].map(target => {
  const all = results[target].tests.filter(t => t.browser === b)
  const n = o => all.filter(t => t.outcome === o).length
  const parts = [[n('passed'), 'passed'], [n('bug'), 'bug'], [n('failed') + n('flaky'), 'failed'], [n('todo'), 'todo']]
  return `<td><div class="bar">${parts.filter(p => p[0]).map(([v, o]) => `<i class="${o}" style="flex:${v}"></i>`).join('')}</div>
    <small>${parts.filter(p => p[0]).map(([v, o]) => `${v} ${LABEL[o].toLowerCase()}`).join(', ') || 'not run'}</small></td>`
}).join('')}</tr>`).join('')

const rtm = catalog.requirements.map(([req, area, text]) => {
  const tests = catalog.tests.filter(t => t[1] === req)
  return tests.map(([id, , type, , , , , expected, def], i) => {
    const run = [...results.new.tests, ...results.old.tests].find(t => t.id === id)
    return `<tr data-text="${esc([req, area, text, id, type, expected, def ?? ''].join(' ').toLowerCase())}">
      ${i ? '<td class="same"></td>' : `<td><b>${req}</b><br>${esc(text)}</td>`}
      <td><b>${id}</b> ${esc(expected)}<br><small>${run ? link(run.file) : ''}</small></td>
      <td>${chip(statusOf('old', id))}</td><td>${chip(statusOf('new', id))}</td><td>${def ?? ''}</td></tr>`
  }).join('') || `<tr class="untested"><td><b>${req}</b><br>${esc(text)}</td><td colspan="4">No test covers this yet</td></tr>`
}).join('')

const fixed = catalog.defects.filter(d => d[4]), ours = catalog.defects.filter(d => !d[4])
const unique = new Set(results.new.tests.filter(t => t.id && t.outcome !== 'todo').map(t => t.id)).size

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TREK test results</title>
<style>
:root{--ink:#14181f;--soft:#5b6472;--paper:#f4f5f3;--card:#fff;--line:#d9dcd7;--sign:#ffc917;--good:#197a4b;--bad:#c2302e;--todo:#6d7480}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.55 "Avenir Next","Segoe UI",system-ui,sans-serif}
a{color:inherit;text-underline-offset:3px}a:hover{text-decoration-thickness:2px}
:focus-visible{outline:3px solid var(--sign);outline-offset:3px}
.wrap{width:min(1180px,100% - 40px);margin-inline:auto}
.hero{background:var(--ink);color:#fff;padding:28px 0 120px}
nav{display:flex;flex-wrap:wrap;gap:8px 26px;align-items:center;font-size:15px}
nav b{background:var(--sign);color:var(--ink);padding:4px 12px;border-radius:4px;margin-right:auto}
nav a{color:#d6dae1;text-decoration:none}nav a:hover{color:#fff;text-decoration:underline}
h1{font-size:clamp(38px,6.4vw,76px);line-height:1.02;letter-spacing:-.025em;margin:72px 0 20px;max-width:13ch;text-wrap:balance}
.hero p{max-width:58ch;font-size:19px;color:#c9ced7;margin:0}
.passes{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:24px;margin-top:-76px}
.pass{background:var(--card);border-radius:16px;box-shadow:0 14px 34px #14181f1f;overflow:hidden}
.pass header{display:flex;align-items:baseline;gap:12px;padding:16px 26px;background:var(--sign)}
.pass header b{font-size:30px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.pass header span:last-child{margin-left:auto}
.figures{display:grid;grid-template-columns:repeat(3,1fr);padding:26px;gap:12px}
.figures strong{display:block;font-size:46px;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
.figures span{color:var(--soft);font-size:14px}.old .hot strong{color:var(--bad)}
.pass footer{border-top:2px dashed var(--line);padding:16px 26px 20px;font-size:14px;color:var(--soft)}
section{padding:84px 0 0}h2{font-size:clamp(28px,3.6vw,42px);letter-spacing:-.02em;line-height:1.1;margin:0 0 10px;text-wrap:balance}
.lead{max-width:66ch;color:var(--soft);margin:0 0 34px}
.defect{display:grid;grid-template-columns:minmax(260px,1fr) 2fr;gap:34px;align-items:center;padding:30px 0;border-top:1px solid var(--line)}
.defect h3{font-size:23px;line-height:1.22;margin:4px 0 16px;text-wrap:balance}
.id{margin:0;font-weight:600}.sev{font-weight:400;color:var(--soft);margin-left:6px}
dl{margin:0 0 14px}dt{font-size:14px;color:var(--soft)}dd{margin:0 0 10px;font-weight:600}.bad{color:var(--bad)}.good{color:var(--good)}
.source{font-size:14px;color:var(--soft);overflow-wrap:anywhere}
.compare{position:relative;border-radius:12px;overflow:hidden;box-shadow:0 8px 26px #14181f24;aspect-ratio:16/9;background:#ddd}
.compare img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.compare .before{clip-path:inset(0 calc(100% - var(--cut)) 0 0)}
.compare:not(.single)::after{content:"";position:absolute;inset:0 auto 0 var(--cut);width:4px;margin-left:-2px;background:var(--sign)}
.compare input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;margin:0}
.compare:focus-within{outline:3px solid var(--sign);outline-offset:3px}
.tag{position:absolute;bottom:12px;background:var(--ink);color:#fff;font-size:14px;padding:3px 11px;border-radius:4px}.left{left:12px}.right{right:12px}
video{width:100%;border-radius:14px;display:block;background:#000;box-shadow:0 14px 34px #14181f30}
.scroll{overflow-x:auto;background:var(--card);border-radius:14px;border:1px solid var(--line)}
table{border-collapse:collapse;width:100%;min-width:720px;font-size:15px}
th,td{text-align:left;vertical-align:top;padding:13px 18px;border-top:1px solid var(--line)}
thead th{border-top:0;font-size:14px;color:var(--soft);font-weight:500}td.same{border-top-color:transparent}
td small,.matrix small{color:var(--soft);font-size:13px}td:first-child{max-width:320px}
.bar{display:flex;gap:2px;height:14px;border-radius:7px;overflow:hidden;margin:5px 0;min-width:200px}
.bar .passed{background:var(--good)}.bar .bug{background:var(--sign)}.bar .failed{background:var(--bad)}.bar .todo{background:#c4c9d0}
.chip{white-space:nowrap;font-size:13.5px;font-weight:600;padding:3px 10px;border-radius:5px;background:#e9ebe8;color:var(--todo)}
.chip.passed{background:#dff1e7;color:#0f5e38}.chip.bug{background:#fff0b8;color:#614a00}.chip.failed,.chip.flaky{background:#fbe0df;color:#8f1d1b}
.tools{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:16px}
.tools input{font:inherit;padding:10px 14px;border:1px solid #aab0b8;border-radius:8px;width:min(380px,100%);background:#fff}
.cover{columns:2 420px;column-gap:44px;list-style:none;padding:0;margin:0}
.cover li{break-inside:avoid;padding:11px 0;border-top:1px solid var(--line)}.cover small{display:block;color:var(--soft);overflow-wrap:anywhere}
.end{padding:56px 0;color:var(--soft);font-size:14px}
@media(max-width:820px){.defect{grid-template-columns:1fr;gap:18px}.hero{padding-bottom:104px}h1{margin-top:48px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body>
<div class="hero"><div class="wrap">
  <nav><b>TREK test results</b><a href="#defects">Defects</a><a href="#tour">Tour</a><a href="#browsers">Browsers</a><a href="#rtm">Traceability</a><a href="#coverage">Assignment</a></nav>
  <h1>One test suite, two versions</h1>
  <p>${unique} test cases run against TREK 4.3.2, which has real bugs, and against 4.3.3, where they are fixed. A bug test that fails on the first and passes on the second proves it detects the bug.</p>
</div></div>
<main class="wrap">
  <div class="passes">
    ${pass('old', 'with the bugs', 'Four of these bugs are gone in 4.3.3. The other three are our own finds.')}
    ${pass('new', 'bugs fixed', 'The three that remain are the defects we found ourselves.')}
  </div>
  <section id="defects"><h2>Bugs caught in 4.3.2 and gone in 4.3.3</h2>
    <p class="lead">Drag across a picture to go from one version to the other. These ${fixed.length} were already reported to TREK. Our work is the automated test that detects each one.</p>
    ${fixed.map(defect).join('')}</section>
  <section><h2>Bugs we found ourselves</h2>
    <p class="lead">From our own exploratory session. They are present in both versions, and a search of TREK's issue list found no report of the same problem.</p>
    ${ours.map(defect).join('')}</section>
  ${existsSync('docs/demo/tour.mp4') ? `<section id="tour"><h2>A tour, driven by the tests</h2><p class="lead">Recorded by Playwright. Every click comes from our page objects.</p><video src="tour.mp4" controls muted playsinline preload="metadata"></video></section>` : ''}
  <section id="browsers"><h2>Browsers and test types</h2><p class="lead">Each check runs in every browser it applies to.</p>
    <div class="scroll"><table class="matrix"><thead><tr><th>Project</th><th>TREK 4.3.2</th><th>TREK 4.3.3</th></tr></thead><tbody>${matrix}</tbody></table></div></section>
  <section id="rtm"><h2>Requirements traceability</h2><p class="lead">Every requirement, the tests that cover it and their latest result.</p>
    <div class="tools"><input id="find" type="search" placeholder="Filter, for example costs or TC-50" aria-label="Filter the table"><span id="shown" role="status"></span></div>
    <div class="scroll"><table><thead><tr><th>Requirement</th><th>Test and expected result</th><th>4.3.2</th><th>4.3.3</th><th>Defect</th></tr></thead><tbody id="rows">${rtm}</tbody></table></div></section>
  <section id="coverage"><h2>Where each assignment item lives</h2><p class="lead">All ${coverage.length} items, with the file to open.</p>
    <ul class="cover">${coverage.map(([item, file, note]) => `<li><b>${esc(item)}</b><small>${link(file)}<br>${esc(note)}</small></li>`).join('')}</ul></section>
  <p class="end">Built by scripts/dashboard.mjs from the Playwright JSON reports. TREK is an open-source project by Maurice Boe and contributors. This is a student test project and is not affiliated with it.</p>
</main>
<script>
document.querySelectorAll('.compare input').forEach(i => i.addEventListener('input', () => i.parentElement.style.setProperty('--cut', i.value + '%')))
const rows = [...document.querySelectorAll('#rows tr')], shown = document.getElementById('shown')
document.getElementById('find').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase(); let n = 0
  rows.forEach(r => { const hit = !q || (r.dataset.text ?? r.textContent.toLowerCase()).includes(q); r.hidden = !hit; n += hit })
  shown.textContent = q ? n + (n === 1 ? ' test' : ' tests') : ''
})
</script></body></html>`

rmSync('site', { recursive: true, force: true })
mkdirSync('site', { recursive: true })
if (existsSync('docs/evidence')) cpSync('docs/evidence', 'site/img', { recursive: true })
if (existsSync('docs/demo/tour.mp4')) cpSync('docs/demo/tour.mp4', 'site/tour.mp4')
writeFileSync('site/index.html', html)
console.log(`site/index.html: ${results.old.tests.length} results on 4.3.2, ${results.new.tests.length} on 4.3.3`)
