# ExamSprint

A study planner for students that builds a day-by-day plan from the exams you have and eases off on the days you are stressed.

Live app: https://tamia02.github.io/examsprint/

![ExamSprint plan view](screenshot.png)

## The problem

When several exams land in the same fortnight, students either freeze or study whatever feels easiest. The usual advice ("make a timetable") ignores two things that decide whether the plan survives: how many hours you can really give on a given day, and how you feel that day. Plans that ignore stress get abandoned by day three.

## What it does

1. You add each exam: subject, date, difficulty (1-5) and how confident you feel right now (1-5).
2. You say how many study hours you can give today, and tap how you feel (Calm to Maxed).
3. ExamSprint builds a plan from today to your last exam. Every day gets a number of 25-minute focus blocks, split across your subjects.
4. Blocks go where they are needed most: harder subjects, subjects you feel less confident about, and exams that are sooner.
5. Stress changes the load. At "Maxed" the day keeps 40% of the hours. Every sixth day in a row is a lighter day on purpose.
6. A built-in 25/5 focus timer runs the block you are on.

Everything runs in the browser. No account, no server, no upload. Data stays in local storage on the device.

## How the plan is calculated

- `loadFactor(stress)`: 1, 2 -> 100%, 3 -> 85%, 4 -> 60%, 5 -> 40%.
- `weight(exam, day) = difficulty * (6 - confidence) / sqrt(daysUntilExam)`. A hard subject you feel shaky about, coming up soon, wins the blocks.
- Blocks for the day = `floor(minutesAvailable / (25 + 5))`.
- Blocks are handed out by weight with the largest-remainder method, so the total always matches the day's capacity and no subject silently drops out.
- After five study days in a row the next day runs at half capacity and is labelled a lighter day.
- An exam on the day itself gets no new study blocks for that subject; the day is marked instead.

## Files

- `index.html` - the whole app: layout, state, timer, rendering.
- `planner.js` - the planning logic, plain functions with no dependencies. Loads in the browser or in Node.
- `test.js` - tests for the planner: date maths, block totals, harder subjects getting more blocks, stress lowering load, lighter days appearing, past exams ignored, sooner exams prioritised.

## Run it

Open `index.html` in a browser. There is no build step.

Tests:

```
node test.js
```

## Built for

Ryze Hacks 2026, Student Wellbeing and Productivity theme.
