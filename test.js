import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {project} from './index.js'
const award={name:'Local',amount:250000,from:2026,confirmedThrough:2026}
const base={start:2026,years:4,cost:4000000,awards:[award]}
const run = a=>project({...base,awards:[{...award,...a}]})
test('one-time awards expire',()=>assert.deepEqual(project(base).map(r=>r.gap),[3750000,4000000,4000000,4000000]))
test('possible renewal stays separate',()=>assert.deepEqual(run({possibleThrough:2028}).map(r=>r.atRisk),[0,250000,250000,0]))
test('late start',()=>assert.equal(run({from:2027,confirmedThrough:2028})[0].confirmed,0))
test('no negative gaps',()=>assert.equal(run({amount:5000000})[0].gap,0))
test('exposure capped at gap',()=>assert.equal(run({amount:5000000,possibleThrough:2027})[1].atRisk,4000000))
test('round half up annually',()=>assert.equal(project({...base,cost:101,growthBps:5000})[1].cost,152))
test('reject duplicate award',()=>assert.throws(()=>project({...base,awards:[award,{...award,name:' LOCAL '}]}),/Duplicate/))
test('reject inverted dates',()=>assert.throws(()=>run({possibleThrough:2025}),/possibleThrough/))
test('reject typos',()=>assert.throws(()=>run({renew:true}),/Unknown/))
test('reject fractional cents',()=>assert.throws(()=>run({amount:1.5}),/amount/))
test('export CSV dollars',()=>assert.match(execFileSync(process.execPath,['cli.js','example.json','--csv']).toString(),/2027,41200.00,15000.00,2500.00,26200.00,23700.00,2500.00/))
