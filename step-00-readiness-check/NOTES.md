# Step 00: Readiness check
Done when all of 7 check passed and i document here.

## Tool versions

- node 24.23.0
- npm 11.21.3
- git 2.54.0
- cf 1.1.0

## Results

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Yes, by committing and tagging this file | |
| 2. The terminal | Yes | Nothing needed |
| 3. Reading TypeScript | Yes, after a follow-up on `await` | Tutor explanation |
| 4. HTTP, JSON and APIs | Yes | Tutor explanation of Bearer tokens |
| 5. SQL basics | Yes | Nothing needed |
| 6. Keeping secrets safe | Yes | Nothing needed |
| 7. Claude project | Yes | Nothing needed |

## Reflection

- What I learned: without `await`, `res` holds a promise, so `res.ok` is undefined. If a key leaks, I kill the key first, because someone may already have a copy.
- What was hard, and how I got past it: I thought `await` makes a call async. I got past it by working out what happens when it is removed.
- What I will learn next on my own: i shall learn more about streamable http mcp server
