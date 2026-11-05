import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { DatabaseService } from '../src/database/database.service';

describe('Master Data & Conditional Student Rostering Module (e2e)', () => {
  let app: INestApplication;
  let db: DatabaseService;
  let adminToken: string;
  let teacherToken: string;
  let class3AId: string;
  let class3BId: string;
  let subjectMathId: string;
  let adminUserId: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    db = app.get(DatabaseService);

    // Login Admin
    const adminLoginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'AdminEduJi2026!' })
      .expect(200);
    adminToken = adminLoginRes.body.data.access_token;
    adminUserId = adminLoginRes.body.data.user.id;

    // Login Teacher
    const teacherLoginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'guru', password: 'GuruEduJi2026!' })
      .expect(200);
    teacherToken = teacherLoginRes.body.data.access_token;

    // Fetch seeded class 3A ID
    const classRes = await db.query(
      `SELECT id FROM class_groups WHERE name = '3A' LIMIT 1`,
    );
    class3AId = classRes.rows[0].id;

    // Fetch seeded class 3B ID
    const class3BRes = await db.query(
      `SELECT id FROM class_groups WHERE name = '3B' LIMIT 1`,
    );
    class3BId = class3BRes.rows[0].id;

    // Fetch seeded subject ID
    const subjectRes = await db.query(
      `SELECT id FROM subjects WHERE name = 'Matematika' LIMIT 1`,
    );
    subjectMathId = subjectRes.rows[0].id;
  });

  afterAll(async () => {
    // Reset school profile name if modified
    await db.query(
      `UPDATE school_profile SET school_name = 'SDIT Al-Farih' WHERE is_singleton = TRUE`,
    );
    // Cleanup any lingering e2e test users
    await db.query(`DELETE FROM users WHERE username LIKE 'test_%' OR username LIKE 'guru_baru_%'`);
    await app?.close();
  });

  // ============================================================================
  // 1. RBAC PERMISSION ENFORCEMENT (D-50)
  // ============================================================================
  describe('RBAC Permission Enforcement (D-50)', () => {
    it('allows teacher to read school-profile, classes, subjects, and students', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/school-profile')
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/v1/classes')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/v1/subjects')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/v1/admin/students')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);
    });

    it('rejects teacher mutations on master data with 403 Forbidden', async () => {
      // School profile mutation
      await request(app.getHttpServer())
        .patch('/api/v1/school-profile')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ school_name: 'Hacked School' })
        .expect(403);

      // Classes mutation
      await request(app.getHttpServer())
        .post('/api/v1/classes')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: '9Z', grade_level: 6 })
        .expect(403);

      // Subjects mutation
      await request(app.getHttpServer())
        .post('/api/v1/subjects')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ name: 'Hacked Subject' })
        .expect(403);

      // Users admin access
      await request(app.getHttpServer())
        .get('/api/v1/admin/users')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(403);

      await request(app.getHttpServer())
        .post('/api/v1/admin/users')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ username: 'hacker', email: 'h@h.com', full_name: 'H', role: 'ADMIN', password: 'password123' })
        .expect(403);

      // Student roster mutation
      await request(app.getHttpServer())
        .post('/api/v1/admin/students')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ student_id: 'STD-HACK', class_group_id: class3AId, full_name: 'Hack' })
        .expect(403);
    });
  });

  // ============================================================================
  // 2. PROFIL SEKOLAH (D-61 SINGLETON)
  // ============================================================================
  describe('School Profile Management (D-61)', () => {
    it('retrieves singleton school profile', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/school-profile')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.school_name).toBeDefined();
      expect(res.body.data.timezone).toBe('Asia/Makassar');
    });

    it('updates school profile by Admin and sets updated_by', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/v1/school-profile')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ school_name: 'SDIT Al-Farih Islamic School' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.school_name).toBe('SDIT Al-Farih Islamic School');
      expect(res.body.data.updated_by).toBe(adminUserId);

      // Verify in DB
      const dbCheck = await db.query(
        `SELECT school_name, updated_by FROM school_profile WHERE is_singleton = TRUE`,
      );
      expect(dbCheck.rows[0].school_name).toBe('SDIT Al-Farih Islamic School');
      expect(dbCheck.rows[0].updated_by).toBe(adminUserId);
    });
  });

  // ============================================================================
  // 3. MASTER KELAS (CLASS GROUPS)
  // ============================================================================
  describe('Class Groups CRUD', () => {
    let createdClassId: string;

    it('creates new class group by Admin', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/classes')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: '1A', grade_level: 1 })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('1A');
      expect(res.body.data.grade_level).toBe(1);
      createdClassId = res.body.data.id;
    });

    it('rejects duplicate class name with 409 Conflict', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/classes')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: '1A', grade_level: 1 })
        .expect(409);

      expect(res.body.message).toContain('sudah digunakan');
    });

    it('rejects invalid grade_level (> 6) with 400 Bad Request', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/classes')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: '7A', grade_level: 7 })
        .expect(400);
    });

    it('retrieves class group list with student counts', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/classes')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      const found = res.body.data.find((c: any) => c.name === '1A');
      expect(found).toBeDefined();
      expect(found.student_count).toBe(0);
    });

    it('retrieves class group detail with student list', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/classes/${createdClassId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('1A');
      expect(Array.isArray(res.body.data.students)).toBe(true);
    });

    it('updates class group name', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/classes/${createdClassId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: '1B' })
        .expect(200);

      expect(res.body.data.name).toBe('1B');
    });

    it('rejects deletion of class group if it contains students (CLASS_NOT_EMPTY)', async () => {
      // 3A has seeded students
      const res = await request(app.getHttpServer())
        .delete(`/api/v1/classes/${class3AId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);

      expect(res.body.message).toBe('CLASS_NOT_EMPTY');
    });

    it('deletes empty class group successfully', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/v1/classes/${createdClassId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);

      const check = await db.query(`SELECT id FROM class_groups WHERE id = $1`, [createdClassId]);
      expect(check.rows.length).toBe(0);
    });
  });

  // ============================================================================
  // 4. MASTER MATA PELAJARAN (SUBJECTS)
  // ============================================================================
  describe('Subjects CRUD', () => {
    let createdSubjectId: string;

    it('creates new subject by Admin', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/subjects')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Seni Budaya' })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Seni Budaya');
      expect(res.body.data.is_active).toBe(true);
      createdSubjectId = res.body.data.id;
    });

    it('rejects duplicate subject name with 409 Conflict', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/subjects')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Seni Budaya' })
        .expect(409);
    });

    it('updates subject', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/subjects/${createdSubjectId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ is_active: false })
        .expect(200);

      expect(res.body.data.is_active).toBe(false);
    });

    it('deletes subject without questions successfully', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/v1/subjects/${createdSubjectId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);

      const check = await db.query(`SELECT id FROM subjects WHERE id = $1`, [createdSubjectId]);
      expect(check.rows.length).toBe(0);
    });
  });

  // ============================================================================
  // 5. MANAJEMEN PENGGUNA STAF (ADMIN & GURU) & REVOKASI D-52
  // ============================================================================
  describe('Staff Users Management & Revocation (D-52)', () => {
    let newUserId: string;

    it('creates new teacher user with bcrypt hashed password', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/admin/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          username: 'guru_baru_e2e',
          email: 'baru_e2e@eduji.local',
          full_name: 'Guru Baru E2E',
          role: 'TEACHER',
          password: 'PasswordBaru2026!',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.username).toBe('guru_baru_e2e');
      expect(res.body.data.role).toBe('TEACHER');
      expect(res.body.data.must_change_password).toBe(true);
      expect(res.body.data.password_hash).toBeUndefined();
      newUserId = res.body.data.id;

      // Verify the new user can authenticate
      const loginCheck = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ username: 'guru_baru_e2e', password: 'PasswordBaru2026!' })
        .expect(200);

      expect(loginCheck.body.success).toBe(true);
    });

    it('rejects creating user with role ADMIN by returning 400 Bad Request (D-67 Single Admin Policy)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/admin/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          username: 'admin_baru_ilegal',
          email: 'admin_ilegal@eduji.local',
          full_name: 'Admin Ilegal E2E',
          role: 'ADMIN',
          password: 'PasswordBaru2026!',
        })
        .expect(400);

      expect(res.body.statusCode).toBe(400);
    });

    it('rejects updating user role to ADMIN by returning 400 Bad Request (D-67 Single Admin Policy)', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/admin/users/${newUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          role: 'ADMIN',
        })
        .expect(400);

      expect(res.body.statusCode).toBe(400);
    });

    it('increments token_version when deactivating user (D-52 Instant Revocation)', async () => {
      const before = await db.query(
        `SELECT token_version FROM users WHERE id = $1`,
        [newUserId],
      );
      const initialVersion = before.rows[0].token_version;

      const res = await request(app.getHttpServer())
        .patch(`/api/v1/admin/users/${newUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ is_active: false })
        .expect(200);

      expect(res.body.data.is_active).toBe(false);
      expect(res.body.data.token_version).toBe(initialVersion + 1);

      // Verify in DB
      const after = await db.query(
        `SELECT is_active, token_version FROM users WHERE id = $1`,
        [newUserId],
      );
      expect(after.rows[0].is_active).toBe(false);
      expect(after.rows[0].token_version).toBe(initialVersion + 1);
    });

    it('Admin retrieves staff users list with 200 OK and sensitive password_hash omitted', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/admin/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(2);

      // Verify every user object has id, username, role, and strictly omits password_hash
      for (const u of res.body.data) {
        expect(u.id).toBeDefined();
        expect(u.username).toBeDefined();
        expect(u.role).toBeDefined();
        expect(u.password_hash).toBeUndefined();
        expect(u.password).toBeUndefined();
      }

      // Verify created user is included
      const found = res.body.data.find((u: any) => u.id === newUserId);
      expect(found).toBeDefined();
      expect(found.username).toBe('guru_baru_e2e');
      expect(found.role).toBe('TEACHER');
      expect(found.is_active).toBe(false);
    });

    it('rejects Teacher attempting to retrieve staff users list with 403 Forbidden', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/admin/users')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(403);
    });
  });

  // ============================================================================
  // 6. MANAJEMEN ROSTER SISWA & AUTO-NORMALISASI (D-58)
  // ============================================================================
  describe('Student Roster Management & Auto-Normalization (D-58)', () => {
    let singleStudentId: string;

    it('creates single student and automatically computes normalized_name (D-58)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/admin/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          student_id: 'STD-E2E-AUTO-01',
          class_group_id: class3AId,
          full_name: '   MUHAMMAD     HUSAIN    ALI   ',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.full_name).toBe('MUHAMMAD     HUSAIN    ALI');
      expect(res.body.data.normalized_name).toBe('muhammad husain ali');
      singleStudentId = res.body.data.id;

      // Verify student can verify identity at login endpoint using lowercase or varied spaces
      const verifyRes = await request(app.getHttpServer())
        .post('/api/v1/students/verify-identity')
        .send({
          class_group_id: class3AId,
          student_id: 'std-e2e-auto-01',
          full_name: 'muhammad   husain   ali',
        })
        .expect(200);

      expect(verifyRes.body.success).toBe(true);
      expect(verifyRes.body.data.identity_token).toBeDefined();
    });

    it('bulk creates students atomically in a single transaction', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/admin/students/bulk')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          class_group_id: class3AId,
          students: [
            { student_id: 'STD-E2E-BULK-01', full_name: '  Khadijah   Azzahra ' },
            { student_id: 'STD-E2E-BULK-02', full_name: 'Fatimah Az-Zahra' },
          ],
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.count).toBe(2);
      expect(res.body.data[0].normalized_name).toBe('khadijah azzahra');
      expect(res.body.data[1].normalized_name).toBe('fatimah az-zahra');

      // Cleanup bulk students
      await db.query(`DELETE FROM students WHERE student_id LIKE 'STD-E2E-BULK-%'`);
    });

    it('queries students with search and filter parameters', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/admin/students?class_group_id=${class3AId}&search=husain`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0].student_id).toBe('STD-E2E-AUTO-01');
    });

    it('rejects Teacher attempting to update student data with 403 Forbidden', async () => {
      await request(app.getHttpServer())
        .patch(`/api/v1/admin/students/${singleStudentId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ full_name: 'Hacked Student Name' })
        .expect(403);
    });

    it('returns 404 Not Found when updating non-existent student ID', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/v1/admin/students/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ full_name: 'Non Existent' })
        .expect(404);

      expect(res.body.statusCode).toBe(404);
      expect(res.body.message).toBe('Siswa tidak ditemukan.');
    });

    it('returns 404 Not Found when moving student to non-existent class group', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/admin/students/${singleStudentId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ class_group_id: '00000000-0000-0000-0000-000000000000' })
        .expect(404);

      expect(res.body.statusCode).toBe(404);
      expect(res.body.message).toBe('Kelas baru tidak ditemukan.');
    });

    it('Admin successfully updates student full_name and re-calculates normalized_name (D-58)', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/admin/students/${singleStudentId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          full_name: '   Muhammad    Husain   Ali   Pratama   ',
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(singleStudentId);
      expect(res.body.data.full_name).toBe('Muhammad    Husain   Ali   Pratama');
      expect(res.body.data.normalized_name).toBe('muhammad husain ali pratama');

      // Verify in DB
      const dbCheck = await db.query(
        `SELECT full_name, normalized_name FROM students WHERE id = $1`,
        [singleStudentId],
      );
      expect(dbCheck.rows[0].full_name).toBe('Muhammad    Husain   Ali   Pratama');
      expect(dbCheck.rows[0].normalized_name).toBe('muhammad husain ali pratama');
    });

    it('Admin successfully moves student to another class group (3A to 3B)', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/admin/students/${singleStudentId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          class_group_id: class3BId,
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.class_group_id).toBe(class3BId);

      // Verify in DB
      const dbCheck = await db.query(
        `SELECT class_group_id FROM students WHERE id = $1`,
        [singleStudentId],
      );
      expect(dbCheck.rows[0].class_group_id).toBe(class3BId);
    });

    // Cleanup single student
    afterAll(async () => {
      if (singleStudentId) {
        await db.query(`DELETE FROM students WHERE id = $1`, [singleStudentId]);
      }
    });
  });

  // ============================================================================
  // 7. PENGHAPUSAN SISWA BERSYARAT (D-62 CONDITIONAL STUDENT ROSTERING)
  // ============================================================================
  describe('Conditional Student Rostering Deletion (D-62)', () => {
    it('executes HARD DELETE when student has 0 exam history', async () => {
      // 1. Create clean student
      const studentRes = await request(app.getHttpServer())
        .post('/api/v1/admin/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          student_id: 'STD-CLEAN-DELETE',
          class_group_id: class3AId,
          full_name: 'Clean Student',
        })
        .expect(201);

      const cleanStudentId = studentRes.body.data.id;

      // 2. Delete the student
      const deleteRes = await request(app.getHttpServer())
        .delete(`/api/v1/admin/students/${cleanStudentId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(deleteRes.body.success).toBe(true);
      expect(deleteRes.body.action).toBe('DELETED');
      expect(deleteRes.body.message).toContain('berhasil dihapus permanen');

      // 3. Confirm HARD DELETE: record no longer exists in DB
      const dbCheck = await db.query(
        `SELECT id FROM students WHERE id = $1`,
        [cleanStudentId],
      );
      expect(dbCheck.rows.length).toBe(0);
    });

    it('executes SOFT DELETE (DEACTIVATED) when student has exam attempt history (D-62)', async () => {
      // 1. Create a student
      const studentRes = await request(app.getHttpServer())
        .post('/api/v1/admin/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          student_id: 'STD-WITH-ATTEMPT',
          class_group_id: class3AId,
          full_name: 'Attempt History Student',
        })
        .expect(201);

      const studentId = studentRes.body.data.id;

      // 2. Insert mock exam, exam_class_access, and attempt for this student
      const examRes = await db.query(
        `INSERT INTO exams (title, subject_id, created_by)
         VALUES ('Ujian E2E History Test', $1, $2)
         RETURNING id`,
        [subjectMathId, adminUserId],
      );
      const examId = examRes.rows[0].id;

      await db.query(
        `INSERT INTO exam_class_accesses (exam_id, class_group_id, access_status)
         VALUES ($1, $2, 'OPEN')`,
        [examId, class3AId],
      );

      const attemptRes = await db.query(
        `INSERT INTO exam_attempts (exam_id, student_id, class_group_id, attempt_number)
         VALUES ($1, $2, $3, 1)
         RETURNING id`,
        [examId, studentId, class3AId],
      );
      const attemptId = attemptRes.rows[0].id;

      // 3. Admin attempts to delete this student
      const deleteRes = await request(app.getHttpServer())
        .delete(`/api/v1/admin/students/${studentId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Verify D-62 response
      expect(deleteRes.body.success).toBe(true);
      expect(deleteRes.body.action).toBe('DEACTIVATED');
      expect(deleteRes.body.message).toContain('D-62');

      // 4. Confirm SOFT DELETE in DB: record still exists, but is_active = false and deactivated_at is set
      const dbCheck = await db.query(
        `SELECT id, is_active, deactivated_at FROM students WHERE id = $1`,
        [studentId],
      );
      expect(dbCheck.rows.length).toBe(1);
      expect(dbCheck.rows[0].is_active).toBe(false);
      expect(dbCheck.rows[0].deactivated_at).not.toBeNull();

      // 5. Verify the student cannot log in / verify identity anymore (receives 403 STUDENT_DEACTIVATED)
      const verifyRes = await request(app.getHttpServer())
        .post('/api/v1/students/verify-identity')
        .send({
          class_group_id: class3AId,
          student_id: 'STD-WITH-ATTEMPT',
          full_name: 'Attempt History Student',
        })
        .expect(403);

      expect(verifyRes.body.message).toBe('STUDENT_DEACTIVATED');

      // 6. Cleanup test records
      await db.query(`DELETE FROM exam_attempts WHERE id = $1`, [attemptId]);
      await db.query(`DELETE FROM exam_class_accesses WHERE exam_id = $1`, [examId]);
      await db.query(`DELETE FROM exams WHERE id = $1`, [examId]);
      await db.query(`DELETE FROM students WHERE id = $1`, [studentId]);
    });

    it('updating student details preserves existing exam attempt history and relational integrity (D-62)', async () => {
      // 0. Clean any residual record from prior aborted run
      await db.query(`DELETE FROM exam_attempts WHERE student_id IN (SELECT id FROM students WHERE student_id = 'STD-WITH-HIST-UPDATE')`);
      await db.query(`DELETE FROM students WHERE student_id = 'STD-WITH-HIST-UPDATE'`);

      // 1. Create a student with attempt
      const sRes = await request(app.getHttpServer())
        .post('/api/v1/admin/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          student_id: 'STD-WITH-HIST-UPDATE',
          class_group_id: class3AId,
          full_name: 'Student Before Update',
        })
        .expect(201);
      const testStudentId = sRes.body.data.id;

      // 2. Insert exam, class access & attempt for this student
      const exRes = await db.query(
        `INSERT INTO exams (title, subject_id, created_by) VALUES ('Ujian Integrity Preserved', $1, $2) RETURNING id`,
        [subjectMathId, adminUserId],
      );
      const exId = exRes.rows[0].id;
      await db.query(
        `INSERT INTO exam_class_accesses (exam_id, class_group_id, access_status) VALUES ($1, $2, 'OPEN')`,
        [exId, class3AId],
      );
      await db.query(
        `INSERT INTO exam_attempts (exam_id, student_id, class_group_id, attempt_number) VALUES ($1, $2, $3, 1) RETURNING id`,
        [exId, testStudentId, class3AId],
      );

      // 3. Admin updates student name (preserving historical attempts)
      const updateRes = await request(app.getHttpServer())
        .patch(`/api/v1/admin/students/${testStudentId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          full_name: 'Student Name Updated',
        })
        .expect(200);

      expect(updateRes.body.success).toBe(true);
      expect(updateRes.body.data.normalized_name).toBe('student name updated');
      expect(updateRes.body.data.class_group_id).toBe(class3AId);

      // 4. Verify historical exam_attempts record is completely preserved and linked
      const attCheck = await db.query(
        `SELECT id, student_id, class_group_id, attempt_number FROM exam_attempts WHERE student_id = $1`,
        [testStudentId],
      );
      expect(attCheck.rows.length).toBe(1);
      expect(attCheck.rows[0].student_id).toBe(testStudentId);

      // 5. Cleanup
      await db.query(`DELETE FROM exam_attempts WHERE student_id = $1`, [testStudentId]);
      await db.query(`DELETE FROM exam_class_accesses WHERE exam_id = $1`, [exId]);
      await db.query(`DELETE FROM exams WHERE id = $1`, [exId]);
      await db.query(`DELETE FROM students WHERE id = $1`, [testStudentId]);
    });
  });
});
