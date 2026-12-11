import { describe, expect, it } from "vitest";
import { courseSchema, folderSchema, registerSchema, taskSchema } from "@/lib/validation";

describe("registerSchema", () => {
  const base = { name: "Sadia", email: "  Sadia@Example.COM ", password: "password123", confirmPassword: "password123" };

  it("normalises the email address", () => {
    expect(registerSchema.parse(base).email).toBe("sadia@example.com");
  });

  it("rejects mismatched passwords", () => {
    const r = registerSchema.safeParse({ ...base, confirmPassword: "different1" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toBe("Passwords do not match");
  });

  it("rejects short passwords", () => {
    expect(registerSchema.safeParse({ ...base, password: "short", confirmPassword: "short" }).success).toBe(false);
  });
});

describe("folderSchema", () => {
  it.each(["CSE115 Labs", "Thesis (draft)", "Physics_2"])("accepts %s", (name) => {
    expect(folderSchema.safeParse({ name }).success).toBe(true);
  });
  it.each(["../etc", "a/b", "<script>", ""])("rejects %s", (name) => {
    expect(folderSchema.safeParse({ name }).success).toBe(false);
  });
});

describe("courseSchema", () => {
  it("upper-cases course codes", () => {
    expect(courseSchema.parse({ code: "cse115", title: "Programming" }).code).toBe("CSE115");
  });
  it("rejects malformed codes", () => {
    expect(courseSchema.safeParse({ code: "Programming", title: "Programming" }).success).toBe(false);
  });
});

describe("taskSchema", () => {
  it("treats an empty due date as no due date", () => {
    expect(taskSchema.parse({ title: "Read chapter 2", dueDate: "" }).dueDate).toBeUndefined();
  });
});
