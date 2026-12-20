#!/usr/bin/env node
import {readFileSync} from 'node:fs'
import {project} from './index.js'
try {
  const [path,format='--table',...extra] = process.argv.slice(2)
  if (!path || extra.length || !['--csv','--json','--table'].includes(format))
    throw new Error('Usage: node cli.js plan.json [--table|--csv|--json]')
  const rows = project(JSON.parse(readFileSync(path,'utf8')))
  if (format === '--json') console.log(JSON.stringify(rows,null,2))
  else {
    const keys = Object.keys(rows[0])
    const dollars = rows.map(row => keys.map(k => {
      const n = row[k]
      return k==='year' ? String(n) : String(BigInt(n)/100n)+'.'+String(n%100).padStart(2,'0')
    }))
    if (format === '--csv') console.log([keys,...dollars].map(r=>r.join(',')).join('\n'))
    else {
      console.log('Annual projections in USD')
      console.table(dollars.map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]]))))
    }
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
