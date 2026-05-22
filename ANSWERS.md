# Answers

## 1. How to run

**Option A — Direct open:**
```
Open index.html in any modern browser (Chrome, Firefox, Safari, Edge)
```

**Option B — Local server:**
```bash
python -m http.server 8000
# Visit http://localhost:8000
```

**Option C — Live Server (VS Code):**
Right-click `index.html` → "Open with Live Server"

No build step, no dependencies, no Node.js required. Everything runs client-side with localStorage for persistence.

---

## 2. Stack & design choices

**Stack:** Vanilla HTML/CSS/JS — no framework, no build step. Chosen because:
- Zero setup friction — open a file and it works
- No version lock-in — works in any browser forever
- Performance is native, no framework overhead
- Debugging is straightforward DOM inspection

**Design decision 1 — Grid columns fixed at `180px` + `var(--cell-size)` for days**

The habit name column is fixed at 180px so habit names never shrink below a readable width. The day cells are fixed at 44px (36px mobile) so they remain easy tap targets. The grid uses explicit column sizing rather than `1fr` so the 7-day columns don't balloon on wide screens. On 1440px the cells stay a consistent size; the container just has more side padding.

**Design decision 2 — Streak badge positioned inline with habit name**

Instead of a separate row or sidebar for streaks, each habit row shows its streak as a small pill badge next to the name. This keeps the streak in the user's peripheral vision while scanning the grid without adding visual noise to the check grid itself. The badge color (purple tint) distinguishes it from the green checked state.

**Why Monday start:** ISO 8601 standard, used internationally (all of Europe, Asia), consistent with calendar apps (Google Calendar, Apple Calendar), better for weekly planning cycles that align with work weeks.

**Streak counts to yesterday if today unchecked:** A streak shouldn't reset at 11:59pm if someone hasn't checked off today's habit yet. The streak extends to yesterday, giving a "grace period" through the current day. This is more forgiving and encourages daily use without punishing someone who checks in the evening.

---

## 3. Responsive & accessibility

**360px phone:** The grid becomes horizontally scrollable with `overflow-x: auto` on the container. Habit name column narrows to 100-120px. Day cells shrink to 32px. The week nav wraps naturally. The add-habit input stacks vertically. Tap targets remain ≥30px.

**1440px laptop:** Max-width of 900px centers the app with breathing room. Grid columns stay fixed-width. No unnecessary stretching. The empty state and modal remain centered.

**Accessibility handled:**
- All interactive elements have visible `:focus-visible` outlines (2px accent ring with offset)
- Buttons have `aria-label` attributes for screen readers
- Check buttons announce habit name + day + completion state
- Modal traps focus conceptually (Escape to close)
- Color is never the sole indicator — checked state uses both color (green fill) and shape (checkmark SVG)
- Disabled/future cells are visually muted + `disabled` attribute + `aria-label` includes disabled state

**Accessibility knowingly skipped:**
- ARIA live regions for streak updates — the streak badge updates on each render but a screen reader won't announce it. With another day I'd add `aria-live="polite"` to the streak badges so a user hears "5 day fire" when a streak changes.

---

## 4. AI usage

**ChatGPT (OpenAI) — asked for help with streak calculation logic:**
> "How do I calculate a consecutive day streak for a habit tracker where each day is stored as a key-value pair { dateString: boolean }? I want it to count up to yesterday if today is unchecked."

What it gave me: a simple loop that starts at today and decrements. I modified it — the AI output started at today regardless of whether today was checked, which means a streak of 3 could show even if today is unchecked and yesterday was the last completed day. I changed it to check `if (!habit.completed[today]) checkDate = addDays(today, -1)` before entering the loop, giving a true "current streak as of yesterday" when today is still open.

**Chrome DevTools Inspect Element:** Used to verify DOM structure when CSS wasn't targeting the right element. Not AI, just standard debugging.

---

## 5. Honest gap

**Gap:** The habit name column cannot be resized and long names just get truncated with ellipsis. If someone adds a habit called "Drink 2 liters of water every day" it cuts off awkwardly.

**Fix with another day:** I'd implement a column resize handle or at minimum a hover tooltip showing the full name. Better yet, I'd add a tooltip on the habit name that appears on hover/tap with the full text. Or I could make the habit name column min-width expand on wider viewports rather than staying fixed — something like `minmax(140px, 200px)` with CSS Grid so longer names get more room on large screens without breaking the fixed-day-column aesthetic.