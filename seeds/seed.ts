import bcrypt from "bcrypt";
import { pool, transaction } from "../src/config/db";

async function seed() {
  await transaction(async (client) => {
    const demo = [
      {
        reg: "24RP00001",
        name: "Aline Uwimana",
        email: "student@rp-demo.test",
        role: "student",
      },
      {
        reg: null,
        name: "Eric Niyonzima",
        email: "lecturer@rp-demo.test",
        role: "lecturer",
      },
      {
        reg: null,
        name: "Diane Mukamana",
        email: "admin@rp-demo.test",
        role: "admin",
      },
    ];
    for (const account of demo) {
      const hash = await bcrypt.hash("Student123!", 12);
      await client.query(
        `INSERT INTO users(reg_number,full_name,email,password_hash,role)
        VALUES ($1,$2,$3,$4,$5) ON CONFLICT(email) DO NOTHING`,
        [account.reg, account.name, account.email, hash, account.role],
      );
    }
    const lecturer = await client.query(
      "SELECT id FROM users WHERE email='lecturer@rp-demo.test'",
    );
    const student = await client.query(
      "SELECT id FROM users WHERE email='student@rp-demo.test'",
    );
    await client.query(
      `INSERT INTO courses(code,name,lecturer_id) VALUES ('ITLAD701','API Development',$1)
      ON CONFLICT(code) DO NOTHING`,
      [lecturer.rows[0].id],
    );
    const course = await client.query(
      "SELECT id FROM courses WHERE code='ITLAD701'",
    );
    await client.query(
      `INSERT INTO enrollments(student_id,course_id,academic_year)
      VALUES ($1,$2,'2026') ON CONFLICT(student_id,course_id,academic_year) DO NOTHING`,
      [student.rows[0].id, course.rows[0].id],
    );
  });
  console.info("Seed complete. Demo password for all accounts: Student123!");
}

seed()
  .then(() => pool.end())
  .catch(async (error: unknown) => {
    console.error("Seed failed", error);
    await pool.end();
    process.exitCode = 1;
  });
