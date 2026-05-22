# Answers

## 1. How to run

- **Direct:** Open `index.html` in a browser.
- **Local server:** Run `python -m http.server 8000` and visit `http://localhost:8000`.

---

## 2. Stack & design choices

**Stack:** Vanilla HTML/CSS/JS. No build step, native performance, simple DOM debugging.

**Design decision 1 -> Fixed grid columns:**
Habit name column fixed at `180px` for readability. Day cells fixed at `44px` (36px mobile) for tap targets. Explicit sizing prevents stretching on wide screens.

**Design decision 2 -> Inline streak badges:**
Streak pills sit next to habit names, keeping them in peripheral vision without cluttering the grid. Purple tint distinguishes them from green checkmarks.

**Streak counts to yesterday if today unchecked:** A streak shouldn't reset at 11:59pm if someone hasn't checked off today's habit yet. The streak extends to yesterday, giving a "grace period" through the current day. This is more forgiving and encourages daily use without punishing someone who checks in the evening.

---

## 3. Responsive & accessibility

**360px phone:** Horizontal scrolling for grid. Narrower name column (100-120px) and day cells (32px). Stacked inputs. Tap targets ≥30px.

**1440px laptop:** Centered 900px max-width container. Fixed-width grid avoids stretching.

**Accessibility handled:**
- `:focus-visible` outlines on interactive elements.
- `aria-label` on buttons.
- Check buttons announce habit name, day, and state.
- Modal traps focus (Escape to close).
- Checked state uses color and shape (checkmark SVG).
- Future/disabled cells are muted and marked `disabled`.

**Accessibility skipped:**
- ARIA live regions for streak updates. Screen readers won't announce streak changes dynamically without `aria-live="polite"`.

---

## 4. AI usage

**Claude — asked for help with streak calculation logic:**
> "How do I calculate a consecutive day streak for a habit tracker where each day is stored as a key-value pair { dateString: boolean }? I want it to count up to yesterday if today is unchecked."

What it gave me: a simple loop that starts at today and decrements. I modified it — the AI output started at today regardless of whether today was checked, which means a streak of 3 could show even if today is unchecked and yesterday was the last completed day. I changed it to check `if (!habit.completed[today]) checkDate = addDays(today, -1)` before entering the loop, giving a true "current streak as of yesterday" when today is still open.

**Chrome DevTools:** Used to verify DOM structure when CSS wasn't targeting the right element, standard debugging.

---

## 5. Honest gap

**Gap:** The habit name column cannot be resized and long names just get truncated with ellipsis. If someone adds a habit called "Drink 2 liters of water every day" it cuts off awkwardly.

**Fix:** Add a hover/tap tooltip to show the full name, or use CSS Grid `minmax()` to allow the column to expand slightly on wider screens while keeping the day columns fixed.