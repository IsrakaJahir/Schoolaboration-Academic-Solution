import { beforeEach, describe, expect, it } from "vitest";
import { authenticate, registerUser } from "@/server/accounts";
import * as courses from "@/server/courses";
import * as files from "@/server/files";
import * as friends from "@/server/friends";
import * as planner from "@/server/planner";
import { UserError } from "@/server/errors";
import { makeUser, testDb } from "./helpers";

type Db = Awaited<ReturnType<typeof testDb>>;
let db: Db;
beforeEach(async () => {
  db = await testDb();
});

const meta = (n: string) => ({ originalName: `${n}.pdf`, storedName: `${crypto.randomUUID()}.pdf`, mimeType: "application/pdf", size: 10 });

async function befriend(a: number, b: { id: number; email: string }, bEmailOwner = a) {
  await friends.sendFriendRequest(db, bEmailOwner, b.email);
  const { incoming } = await friends.listFriendData(db, b.id);
  await friends.respondToRequest(db, b.id, incoming[0].id, true);
}

describe("accounts", () => {
  it("stores a bcrypt hash, never the password", async () => {
    await registerUser(db, { name: "Ana", email: "ana@test.dev", password: "password123" });
    const row = await db.query.users.findFirst();
    expect(row?.passwordHash).toMatch(/^\$2[aby]\$12\$/);
    expect(row?.passwordHash).not.toContain("password123");
  });

  it("refuses duplicate emails", async () => {
    await makeUser(db, "Ana");
    await expect(makeUser(db, "Ana")).rejects.toThrow(UserError);
  });

  it("authenticates only with the right password", async () => {
    await makeUser(db, "Ana");
    expect(await authenticate(db, "ana@test.dev", "password123")).toMatchObject({ name: "Ana" });
    expect(await authenticate(db, "ana@test.dev", "wrong-password")).toBeNull();
    expect(await authenticate(db, "nobody@test.dev", "password123")).toBeNull();
  });
});

describe("friends", () => {
  it("creates a pending request that the addressee can accept", async () => {
    const ana = await makeUser(db, "Ana");
    const ben = await makeUser(db, "Ben");
    expect(await friends.sendFriendRequest(db, ana.id, ben.email)).toEqual({ accepted: false, name: "Ben" });
    expect((await friends.listFriendData(db, ana.id)).outgoing).toHaveLength(1);

    const { incoming } = await friends.listFriendData(db, ben.id);
    // only the addressee may answer
    await expect(friends.respondToRequest(db, ana.id, incoming[0].id, true)).rejects.toThrow("Request not found");
    await friends.respondToRequest(db, ben.id, incoming[0].id, true);
    expect(await friends.areFriends(db, ana.id, ben.id)).toBe(true);
  });

  it("accepts automatically when both people send a request", async () => {
    const ana = await makeUser(db, "Ana");
    const ben = await makeUser(db, "Ben");
    await friends.sendFriendRequest(db, ana.id, ben.email);
    expect(await friends.sendFriendRequest(db, ben.id, ana.email)).toEqual({ accepted: true, name: "Ana" });
    expect(await friends.areFriends(db, ben.id, ana.id)).toBe(true);
  });

  it("rejects self, unknown and duplicate requests", async () => {
    const ana = await makeUser(db, "Ana");
    const ben = await makeUser(db, "Ben");
    await expect(friends.sendFriendRequest(db, ana.id, ana.email)).rejects.toThrow("yourself");
    await expect(friends.sendFriendRequest(db, ana.id, "ghost@test.dev")).rejects.toThrow("No student");
    await friends.sendFriendRequest(db, ana.id, ben.email);
    await expect(friends.sendFriendRequest(db, ana.id, ben.email)).rejects.toThrow("already sent");
  });
});

describe("folders, files and sharing", () => {
  it("keeps folder names unique per student", async () => {
    const ana = await makeUser(db, "Ana");
    const ben = await makeUser(db, "Ben");
    await files.createFolder(db, ana.id, "Labs");
    await expect(files.createFolder(db, ana.id, "Labs")).rejects.toThrow(UserError);
    await expect(files.createFolder(db, ben.id, "Labs")).resolves.toBeTruthy();
  });

  it("does not let one student upload into another's folder", async () => {
    const ana = await makeUser(db, "Ana");
    const ben = await makeUser(db, "Ben");
    const folder = await files.createFolder(db, ana.id, "Labs");
    await expect(files.addFileRecord(db, ben.id, folder.id, meta("x"))).rejects.toThrow("Folder not found");
  });

  it("only allows sharing with accepted friends", async () => {
    const ana = await makeUser(db, "Ana");
    const ben = await makeUser(db, "Ben");
    const folder = await files.createFolder(db, ana.id, "Labs");
    const file = await files.addFileRecord(db, ana.id, folder.id, meta("lab1"));

    await expect(files.shareFile(db, ana.id, file.id, ben.id)).rejects.toThrow("only share files with friends");
    await befriend(ana.id, ben);
    await files.shareFile(db, ana.id, file.id, ben.id);
    await files.shareFile(db, ana.id, file.id, ben.id); // sharing twice is harmless
    expect(await files.listSharedWithMe(db, ben.id)).toHaveLength(1);
  });

  it("checks download permission: owner and share recipients only", async () => {
    const ana = await makeUser(db, "Ana");
    const ben = await makeUser(db, "Ben");
    const eve = await makeUser(db, "Eve");
    const folder = await files.createFolder(db, ana.id, "Labs");
    const file = await files.addFileRecord(db, ana.id, folder.id, meta("lab1"));

    expect(await files.getDownloadableFile(db, ana.id, file.id)).not.toBeNull();
    expect(await files.getDownloadableFile(db, ben.id, file.id)).toBeNull();

    await befriend(ana.id, ben);
    await files.shareFile(db, ana.id, file.id, ben.id);
    expect(await files.getDownloadableFile(db, ben.id, file.id)).not.toBeNull();
    expect(await files.getDownloadableFile(db, eve.id, file.id)).toBeNull();

    await files.unshareFile(db, ana.id, file.id, ben.id);
    expect(await files.getDownloadableFile(db, ben.id, file.id)).toBeNull();
  });

  it("deleting a folder deletes its files and shares and returns their storage names", async () => {
    const ana = await makeUser(db, "Ana");
    const ben = await makeUser(db, "Ben");
    const folder = await files.createFolder(db, ana.id, "Labs");
    const f1 = await files.addFileRecord(db, ana.id, folder.id, meta("a"));
    await files.addFileRecord(db, ana.id, folder.id, meta("b"));
    await befriend(ana.id, ben);
    await files.shareFile(db, ana.id, f1.id, ben.id);

    await expect(files.deleteFolder(db, ben.id, folder.id)).rejects.toThrow("Folder not found");
    const removed = await files.deleteFolder(db, ana.id, folder.id);
    expect(removed).toHaveLength(2);
    expect(await files.listSharedWithMe(db, ben.id)).toHaveLength(0);
    expect((await files.listFolders(db, ana.id))).toHaveLength(0);
  });

  it("counts files per folder", async () => {
    const ana = await makeUser(db, "Ana");
    const a = await files.createFolder(db, ana.id, "A");
    await files.createFolder(db, ana.id, "B");
    await files.addFileRecord(db, ana.id, a.id, meta("1"));
    await files.addFileRecord(db, ana.id, a.id, meta("2"));
    const list = await files.listFolders(db, ana.id);
    expect(list.map((f) => [f.name, f.fileCount])).toEqual([["A", 2], ["B", 0]]);
  });
});

describe("courses", () => {
  it("normalises codes and refuses duplicates", async () => {
    const ana = await makeUser(db, "Ana");
    const course = await courses.createCourse(db, ana.id, { code: "CSE 115", title: "Programming", description: "" });
    expect(course.code).toBe("CSE115");
    await expect(courses.createCourse(db, ana.id, { code: "CSE115", title: "Again", description: "" })).rejects.toThrow("already exists");
  });

  it("lets the uploader or the course owner remove materials, nobody else", async () => {
    const owner = await makeUser(db, "Owner");
    const ben = await makeUser(db, "Ben");
    const eve = await makeUser(db, "Eve");
    const course = await courses.createCourse(db, owner.id, { code: "MAT120", title: "Calculus", description: "" });
    const m1 = await courses.addMaterial(db, ben.id, course.id, { title: "Week 1", ...meta("w1") });
    const m2 = await courses.addMaterial(db, ben.id, course.id, { title: "Week 2", ...meta("w2") });

    await expect(courses.deleteMaterial(db, eve.id, m1.id)).rejects.toThrow(UserError);
    await courses.deleteMaterial(db, ben.id, m1.id);
    await courses.deleteMaterial(db, owner.id, m2.id);
    expect((await courses.getCourse(db, course.id))?.materials).toHaveLength(0);
  });
});

describe("notes and tasks", () => {
  it("keeps notes private to their owner", async () => {
    const ana = await makeUser(db, "Ana");
    const ben = await makeUser(db, "Ben");
    const note = await planner.createNote(db, ana.id, { title: "Exam tips", body: "..." });
    await expect(planner.updateNote(db, ben.id, note.id, { title: "hacked", body: "" })).rejects.toThrow("Note not found");
    await planner.deleteNote(db, ben.id, note.id);
    expect(await planner.listNotes(db, ana.id)).toHaveLength(1);
    expect(await planner.listNotes(db, ben.id)).toHaveLength(0);
  });

  it("orders open tasks by due date, undated last, done at the end", async () => {
    const ana = await makeUser(db, "Ana");
    const done = await planner.createTask(db, ana.id, { title: "done", dueDate: "2026-01-01" });
    await planner.createTask(db, ana.id, { title: "no date" });
    await planner.createTask(db, ana.id, { title: "later", dueDate: "2026-03-01" });
    await planner.createTask(db, ana.id, { title: "sooner", dueDate: "2026-02-01" });
    await planner.toggleTask(db, ana.id, done.id);
    expect((await planner.listTasks(db, ana.id)).map((t) => t.title)).toEqual(["sooner", "later", "no date", "done"]);
    expect((await planner.dashboardStats(db, ana.id)).openTasks).toBe(3);
  });

  it("does not let another student toggle a task", async () => {
    const ana = await makeUser(db, "Ana");
    const ben = await makeUser(db, "Ben");
    const task = await planner.createTask(db, ana.id, { title: "mine" });
    await planner.toggleTask(db, ben.id, task.id);
    expect((await planner.listTasks(db, ana.id))[0].done).toBe(false);
  });
});
