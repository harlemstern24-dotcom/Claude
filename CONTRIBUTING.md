# Contributing to AwardSpan

Open an issue with a fictional budget, expected result and actual result. Never attach financial aid letters or student records. For changes, fork the project, create a branch, add a test and run node --test from the project root. Explain any output changes in your pull request.

## Suggested first contributions

- Add a regression test for a zero-cost year followed by a conditional award. Both gaps should stay at zero.
- Document how a counselor could import projection.csv into a spreadsheet with currency formatting.
- Add a Spanish quick start with the same figures as the English example.
- Propose per-year cost overrides for transfer students. Specify how growth resumes after an override before implementing it.

Keep existing JSON fields compatible. Use fictional examples and explain rounding choices.
