import { expect, it } from "vitest";
import { daysUntil, dueLabel } from "@/lib/dates";

it("counts whole days until a due date, ignoring the time of day", () => {
  const today = new Date(2026, 4, 10, 18, 30);
  expect(daysUntil("2026-05-10", today)).toBe(0);
  expect(daysUntil("2026-05-11", today)).toBe(1);
  expect(daysUntil("2026-05-07", today)).toBe(-3);
});

it("labels due dates", () => {
  expect(dueLabel(0)).toBe("Due today");
  expect(dueLabel(1)).toBe("Due tomorrow");
  expect(dueLabel(5)).toBe("Due in 5 days");
  expect(dueLabel(-1)).toBe("1 day overdue");
  expect(dueLabel(-4)).toBe("4 days overdue");
});
