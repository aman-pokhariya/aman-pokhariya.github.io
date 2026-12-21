// Checklist 3: the green calendar. GitHub's answers are read by two functions in
// src/lib/github.ts. They get small made-up answers here, so these tests need no
// internet and always give the same result.
import { readApiAnswer, readProfilePage, type Day } from '../src/lib/github';
import { expect, test } from './robot';

// 53 weeks: nothing on most days, two contributions every Monday, nine on the last day.
const start = Date.UTC(2026, 0, 4); // a Sunday
const year: Day[] = Array.from({ length: 53 * 7 }, (_, index) => ({
  date: new Date(start + index * 86_400_000).toISOString().slice(0, 10),
  ...(index === 53 * 7 - 1 ? { count: 9, level: 4 } : index % 7 === 1 ? { count: 2, level: 1 } : { count: 0, level: 0 }),
}));

test.describe('reading the calendar', () => {
  test.skip(({ isMobile }) => isMobile, 'The same on a phone');

  test('from the API', () => {
    const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
    const answer = (days: Day[]) => ({
      data: {
        user: {
          contributionsCollection: {
            contributionCalendar: {
              weeks: Array.from({ length: Math.ceil(days.length / 7) }, (_, week) => ({
                contributionDays: days.slice(week * 7, week * 7 + 7).map(({ date, count, level }) => ({
                  date,
                  contributionCount: count,
                  contributionLevel: levels[level],
                })),
              })),
            },
          },
        },
      },
    });
    expect(readApiAnswer(answer(year))).toEqual(year);

    // Better no calendar than half a calendar.
    expect(() => readApiAnswer(answer(year.slice(0, 30)))).toThrow();
    expect(() => readApiAnswer({ errors: [{ message: 'Bad credentials' }] })).toThrow();
  });

  test('from the profile page', () => {
    // GitHub's table has one row per weekday: all Sundays, then all Mondays...
    const rows = [0, 1, 2, 3, 4, 5, 6].map((weekday) => year.filter((_, index) => index % 7 === weekday));
    const html = rows
      .map((days, row) =>
        days
          .map(({ date, count, level }, column) => {
            const id = `contribution-day-component-${row}-${column}`;
            const text = count ? `${count} contributions on January 4th.` : 'No contributions on January 4th.';
            return `<td tabindex="-1" data-ix="${column}" data-date="${date}" id="${id}" data-level="${level}" role="gridcell" class="ContributionCalendar-day"></td>
              <tool-tip id="tooltip-${id}" for="${id}" popover="manual" data-type="label" class="sr-only">${text}</tool-tip>`;
          })
          .join('\n'),
      )
      .join('\n');
    expect(readProfilePage(html)).toEqual(year);
    expect(() => readProfilePage('<html><body>Something else</body></html>')).toThrow();
  });
});

test('the calendar on the home page adds up', async ({ page }) => {
  await page.goto('/');
  const calendar = page.locator('#github .calendar');
  test.skip((await calendar.count()) === 0, 'GitHub gave no calendar during this build');

  // Green squares say how many contributions they stand for: "3 contributions on 5 May 2026".
  const squares = calendar.locator('.squares i');
  const counts = await squares.evaluateAll((days) => days.map((day) => Number.parseInt(day.getAttribute('title') ?? '0', 10)));
  expect(counts.length).toBeGreaterThanOrEqual(300);
  const total = counts.reduce((sum, count) => sum + count, 0);
  await expect(calendar.locator('figcaption')).toContainText(`${total} contribution`);

  // The newest day matters most, so it must be on the screen, also on a phone.
  await calendar.scrollIntoViewIfNeeded();
  await expect(squares.last()).toBeInViewport();
});
