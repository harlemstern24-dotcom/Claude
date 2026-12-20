# AwardSpan

A dependency-free JavaScript library and command-line tool for college cost planners. Keep confirmed scholarships separate from possible renewals, then export both projections to a spreadsheet. All calculations run locally.

## Try it

Install Node.js 20 or newer. From the extracted project directory run

    node cli.js example.json
    node cli.js example.json --csv > projection.csv
    node --test

Copy example.json to plan.json and replace the fictional numbers. Keep your personal file out of Git. Each year is the starting calendar year of an academic year.

| Sample year | Cost | Confirmed aid | Gap | Gap if renewed |
| --- | ---: | ---: | ---: | ---: |
| 2026 | $40,000 | $17,500 | $22,500 | $22,500 |
| 2027 | $41,200 | $15,000 | $26,200 | $23,700 |

The sample community scholarship is confirmed for one year. Counting three more payments would lower the four-year gap by $7,500. Change possibleThrough to 2026 to model a strictly one-time award.

## Use in a project

Import the module directly from a local copy. No registry installation is needed.

```js
import { project } from './index.js'
const rows = project({
  start: 2026, years: 4, cost: 4000000, growthBps: 300,
  awards: [{name: 'Local grant', amount: 250000, from: 2026,
            confirmedThrough: 2026, possibleThrough: 2029}]
})
console.log(rows[1].gap / 100) // 41200 dollars
```

## Data contract

- start is an integer from 1900 to 9900. years is 1 to 10.
- cost is the initial annual cost in cents. Optional growthBps is annual growth in basis points from -10000 to 10000. Defaults to zero. Costs compound with half-up rounding to cents each year.
- awards defaults to an empty list. Give each award a unique name and a positive annual amount in cents. Dates are inclusive and must fit the projection. Use from through confirmedThrough for confirmed funding. Optional possibleThrough extends the award conditionally.
- project() and --json return integer cents. The table and --csv use dollars. confirmed and conditional are separate amounts. gap is cost less confirmed funding, floored at zero. gapIfRenewed assumes all conditional awards renew. atRisk is the difference between those gaps.

This model assumes fixed annual awards and no surplus carryover. It does not model eligibility rules, grant displacement, loan costs or changes in enrollment. Verify terms with the issuing organization.
