function integer(value, label, min=0, max=Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < min || value > max)
    throw new RangeError(label + ' must be an integer between ' + min + ' and ' + max)
  return value
}
function fields(obj, keys) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new TypeError('Expected an object')
  for (const key of Object.keys(obj))
    if (!keys.includes(key)) throw new Error('Unknown field ' + key)
}

// Monetary inputs and outputs are integer cents. End years are inclusive.
export function project(plan) {
  fields(plan,['start','years','cost','growthBps','awards'])
  const {start, years, growthBps=0, awards=[]} = plan
  integer(start,'start',1900,9900)
  integer(years,'years',1,10)
  integer(growthBps,'growthBps',-10000,10000)
  let cost = integer(plan.cost,'cost')
  if (!Array.isArray(awards)) throw new TypeError('Expected awards array')
  const names = new Set()
  const end = start + years - 1
  for (const a of awards) {
    fields(a,['name','amount','from','confirmedThrough','possibleThrough'])
    if (typeof a.name !== 'string' || !a.name.trim()) throw new Error('Missing award name')
    const key = a.name.trim().toLowerCase()
    if (names.has(key)) throw new Error('Duplicate award ' + a.name)
    names.add(key)
    integer(a.amount,'amount',1)
    integer(a.from,'from',start,end)
    integer(a.confirmedThrough,'confirmedThrough',a.from,end)
    if (a.possibleThrough !== undefined)
      integer(a.possibleThrough,'possibleThrough',a.confirmedThrough,end)
  }
  const rows = []
  for (let year=start; year<=end; year++) {
    if (year > start)
      cost = integer(Number((BigInt(cost)*BigInt(10000+growthBps)+5000n)/10000n),'projected cost')
    let confirmed=0, conditional=0
    for (const a of awards) {
      if (year < a.from) continue
      if (year <= a.confirmedThrough) confirmed += a.amount
      else if (year <= (a.possibleThrough ?? a.confirmedThrough)) conditional += a.amount
    }
    integer(confirmed+conditional,'combined awards')
    const gap = Math.max(0,cost-confirmed)
    const gapIfRenewed = Math.max(0,gap-conditional)
    rows.push({year,cost,confirmed,conditional,gap,gapIfRenewed,atRisk:gap-gapIfRenewed})
  }
  return rows
}
