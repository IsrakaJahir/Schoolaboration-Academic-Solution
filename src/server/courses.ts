import { count, desc, eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { courseMaterials, courses, users } from "@/db/schema";
import { UserError } from "./errors";

const normaliseCode = (code: string) => code.replace(/\s+/g, "");

export async function createCourse(db: Db, ownerId: number, input: { code: string; title: string; description: string }) {
  const code = normaliseCode(input.code);
  const exists = await db.query.courses.findFirst({ where: eq(courses.code, code), columns: { id: true } });
  if (exists) throw new UserError(`Course ${code} already exists`);
  const [course] = await db.insert(courses).values({ ...input, code, ownerId }).returning();
  return course;
}

export async function listCourses(db: Db) {
  return db
    .select({
      id: courses.id,
      code: courses.code,
      title: courses.title,
      description: courses.description,
      ownerName: users.name,
      materialCount: count(courseMaterials.id),
    })
    .from(courses)
    .innerJoin(users, eq(users.id, courses.ownerId))
    .leftJoin(courseMaterials, eq(courseMaterials.courseId, courses.id))
    .groupBy(courses.id)
    .orderBy(courses.code);
}

export async function getCourse(db: Db, courseId: number) {
  const course = await db.query.courses.findFirst({ where: eq(courses.id, courseId) });
  if (!course) return null;
  const owner = await db.query.users.findFirst({ where: eq(users.id, course.ownerId), columns: { name: true } });
  const materials = await db
    .select({
      id: courseMaterials.id,
      title: courseMaterials.title,
      originalName: courseMaterials.originalName,
      size: courseMaterials.size,
      createdAt: courseMaterials.createdAt,
      uploadedById: courseMaterials.uploadedById,
      uploadedBy: users.name,
    })
    .from(courseMaterials)
    .innerJoin(users, eq(users.id, courseMaterials.uploadedById))
    .where(eq(courseMaterials.courseId, courseId))
    .orderBy(desc(courseMaterials.createdAt));
  return { ...course, ownerName: owner?.name ?? "", materials };
}

/** Any signed-in student can contribute materials to a course (a shared class library). */
export async function addMaterial(
  db: Db,
  userId: number,
  courseId: number,
  meta: { title: string; originalName: string; storedName: string; mimeType: string; size: number },
) {
  const course = await db.query.courses.findFirst({ where: eq(courses.id, courseId), columns: { id: true } });
  if (!course) throw new UserError("Course not found");
  const [material] = await db.insert(courseMaterials).values({ ...meta, courseId, uploadedById: userId }).returning();
  return material;
}

/** Materials can be removed by the person who uploaded them or by the course owner. */
export async function deleteMaterial(db: Db, userId: number, materialId: number) {
  const material = await db.query.courseMaterials.findFirst({ where: eq(courseMaterials.id, materialId) });
  if (!material) throw new UserError("Material not found");
  const course = await db.query.courses.findFirst({ where: eq(courses.id, material.courseId) });
  if (material.uploadedById !== userId && course?.ownerId !== userId) {
    throw new UserError("Only the uploader or the course owner can remove this material");
  }
  await db.delete(courseMaterials).where(eq(courseMaterials.id, materialId));
  return material;
}

export async function getMaterial(db: Db, materialId: number) {
  return db.query.courseMaterials.findFirst({ where: eq(courseMaterials.id, materialId) });
}

export async function countCourses(db: Db) {
  const [row] = await db.select({ n: count() }).from(courses);
  return row.n;
}

