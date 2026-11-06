import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { DatabaseService } from '../../database/database.service';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { CopyRosterDto } from './dto/copy-roster.dto';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { MoveStudentsDto } from './dto/move-students.dto';

@Injectable()
export class MasterDataService {
  private readonly logger = new Logger(MasterDataService.name);

  constructor(private readonly databaseService: DatabaseService) {}

  // ==========================================================================
  // 1. MANAJEMEN AKUN GURU (TEACHERS — D-67, D-68)
  // ==========================================================================

  async getTeachers() {
    const res = await this.databaseService.query(
      `SELECT id, username, email, full_name, role, is_active, last_login_at, created_at
       FROM users 
       WHERE role = 'TEACHER'
       ORDER BY full_name ASC`,
    );

    return res.rows.map((u) => ({
      id: u.id,
      name: u.full_name,
      username: u.username,
      email: u.email,
      role: u.role,
      isActive: u.is_active,
      lastLoginAt: u.last_login_at,
      createdAt: u.created_at,
    }));
  }

  async createTeacher(dto: CreateTeacherDto, actorId: string, ip: string) {
    const cleanFullName = (dto.fullName || dto.name || '').trim();
    if (!cleanFullName) {
      throw new BadRequestException('Nama lengkap guru wajib diisi.');
    }
    const cleanEmail = dto.email.trim().toLowerCase();
    const cleanUsername = (dto.username || cleanEmail.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_')).trim();
    const hasCustomPassword = Boolean(dto.password && dto.password.trim());
    const initialPassword = hasCustomPassword 
      ? dto.password!.trim() 
      : `Guru${Math.floor(100000 + Math.random() * 900000)}!`;

    // 1. Cek keunikan username dan email
    const existing = await this.databaseService.query(
      'SELECT id FROM users WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($2)',
      [cleanUsername, cleanEmail],
    );

    if (existing.rows.length > 0) {
      throw new ConflictException('Username atau email guru sudah terdaftar di sistem.');
    }

    // 2. Hash sandi guru dengan bcrypt 12 salt rounds
    const passwordHash = await bcrypt.hash(initialPassword, 12);

    // 3. Simpan akun (role mutlak TEACHER per D-67)
    // Jika dibuatkan sandi sementara sistem, must_change_password = TRUE (R-07), jika admin set custom maka FALSE (D-68)
    const mustChange = !hasCustomPassword;
    const insertRes = await this.databaseService.query(
      `INSERT INTO users (username, email, password_hash, full_name, role, is_active, must_change_password)
       VALUES ($1, $2, $3, $4, 'TEACHER', TRUE, $5)
       RETURNING id, username, email, full_name, role, is_active, must_change_password, created_at`,
      [cleanUsername, cleanEmail, passwordHash, cleanFullName, mustChange],
    );

    const teacher = insertRes.rows[0];

    // 4. Catat jejak audit log (D-59)
    await this.logAudit(actorId, 'TEACHER_CREATED', 'users', teacher.id, null, {
      username: teacher.username,
      email: teacher.email,
      fullName: teacher.full_name,
      temporaryPasswordIssued: !hasCustomPassword,
    }, ip);

    return {
      id: teacher.id,
      name: teacher.full_name,
      username: teacher.username,
      email: teacher.email,
      role: teacher.role,
      isActive: teacher.is_active,
      temporaryPassword: !hasCustomPassword ? initialPassword : undefined,
      createdAt: teacher.created_at,
    };
  }

  async resetTeacherPassword(id: string, actorId: string, ip: string) {
    const checkRes = await this.databaseService.query(
      'SELECT id, username, email, full_name FROM users WHERE id = $1 AND role = \'TEACHER\'',
      [id],
    );

    if (checkRes.rows.length === 0) {
      throw new NotFoundException('Akun guru tidak ditemukan.');
    }

    const teacher = checkRes.rows[0];
    const temporaryPassword = `Guru${Math.floor(100000 + Math.random() * 900000)}!`;
    const passwordHash = await bcrypt.hash(temporaryPassword, 12);

    await this.databaseService.query(
      `UPDATE users 
       SET password_hash = $1, 
           must_change_password = TRUE, 
           token_version = token_version + 1, 
           updated_at = NOW() 
       WHERE id = $2`,
      [passwordHash, id],
    );

    await this.logAudit(actorId, 'TEACHER_PASSWORD_RESET', 'users', id, null, { temporaryPasswordIssued: true }, ip);

    return {
      teacherId: id,
      name: teacher.full_name,
      temporaryPassword,
      message: `Kata sandi sementara baru berhasil diterbitkan untuk ${teacher.full_name}. Seluruh sesi aktif telah dicabut.`,
    };
  }

  async updateTeacher(id: string, dto: UpdateTeacherDto, actorId: string, ip: string) {
    const checkRes = await this.databaseService.query(
      'SELECT id, username, email, full_name, is_active FROM users WHERE id = $1 AND role = \'TEACHER\'',
      [id],
    );

    if (checkRes.rows.length === 0) {
      throw new NotFoundException('Akun guru tidak ditemukan.');
    }

    const before = checkRes.rows[0];
    const updates: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (dto.fullName !== undefined) {
      updates.push(`full_name = $${idx++}`);
      values.push(dto.fullName.trim());
    }

    if (dto.email !== undefined) {
      // Cek keunikan email
      const emailCheck = await this.databaseService.query(
        'SELECT id FROM users WHERE LOWER(email) = LOWER($1) AND id != $2',
        [dto.email.trim(), id],
      );
      if (emailCheck.rows.length > 0) {
        throw new ConflictException('Email sudah digunakan oleh akun lain.');
      }
      updates.push(`email = $${idx++}`);
      values.push(dto.email.trim());
    }

    if (dto.password) {
      const passwordHash = await bcrypt.hash(dto.password, 12);
      updates.push(`password_hash = $${idx++}`);
      values.push(passwordHash);
      updates.push(`token_version = token_version + 1`);
    }

    if (dto.isActive !== undefined) {
      updates.push(`is_active = $${idx++}`);
      values.push(dto.isActive);
      if (!dto.isActive) {
        updates.push(`token_version = token_version + 1`);
      }
    }

    if (updates.length === 0) {
      return before;
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const res = await this.databaseService.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${idx}
       RETURNING id, username, email, full_name, role, is_active, updated_at`,
      values,
    );

    const after = res.rows[0];
    await this.logAudit(actorId, 'TEACHER_UPDATED', 'users', id, before, after, ip);

    return {
      id: after.id,
      name: after.full_name,
      username: after.username,
      email: after.email,
      role: after.role,
      isActive: after.is_active,
      updatedAt: after.updated_at,
    };
  }

  async deleteTeacher(id: string, actorId: string, ip: string) {
    const res = await this.databaseService.query(
      `UPDATE users 
       SET is_active = FALSE, token_version = token_version + 1, updated_at = NOW() 
       WHERE id = $1 AND role = 'TEACHER'
       RETURNING id, full_name, is_active`,
      [id],
    );

    if (res.rows.length === 0) {
      throw new NotFoundException('Akun guru tidak ditemukan.');
    }

    await this.logAudit(actorId, 'TEACHER_DEACTIVATED', 'users', id, null, res.rows[0], ip);
    return { message: 'Akun guru berhasil dinonaktifkan.' };
  }

  // ==========================================================================
  // 2. MANAJEMEN ROMBEL KELAS (CLASS GROUPS — D-70)
  // ==========================================================================

  async getClasses() {
    const res = await this.databaseService.query(
      `SELECT 
         c.id, 
         c.name, 
         c.grade_level, 
         COUNT(s.id) FILTER (WHERE s.is_active = TRUE)::int AS student_count
       FROM class_groups c
       LEFT JOIN students s ON s.class_group_id = c.id
       GROUP BY c.id, c.name, c.grade_level
       ORDER BY c.grade_level ASC, c.name ASC`,
    );

    return res.rows.map((c) => ({
      id: c.id,
      name: c.name,
      grade: c.grade_level,
      studentCount: c.student_count,
    }));
  }

  async createClass(name: string, gradeLevel: number, actorId: string, ip: string) {
    const cleanName = name.trim().toUpperCase();
    const existing = await this.databaseService.query(
      'SELECT id FROM class_groups WHERE UPPER(name) = $1',
      [cleanName],
    );

    if (existing.rows.length > 0) {
      throw new ConflictException(`Rombel '${cleanName}' sudah terdaftar.`);
    }

    const res = await this.databaseService.query(
      `INSERT INTO class_groups (name, grade_level)
       VALUES ($1, $2)
       RETURNING id, name, grade_level, created_at`,
      [cleanName, gradeLevel],
    );

    const cls = res.rows[0];
    await this.logAudit(actorId, 'CLASS_CREATED', 'class_groups', cls.id, null, cls, ip);

    return {
      id: cls.id,
      name: cls.name,
      grade: cls.grade_level,
      studentCount: 0,
    };
  }

  // ==========================================================================
  // 3. MANAJEMEN DATA SISWA (STUDENTS — D-58, D-62, D-51)
  // ==========================================================================

  async getStudents(classGroupId?: string, search?: string, isActive?: boolean) {
    const conditions: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (classGroupId) {
      conditions.push(`s.class_group_id = $${idx++}`);
      values.push(classGroupId);
    }

    if (isActive !== undefined) {
      conditions.push(`s.is_active = $${idx++}`);
      values.push(isActive);
    }

    if (search && search.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      conditions.push(`(LOWER(s.full_name) LIKE $${idx} OR LOWER(s.student_id) LIKE $${idx})`);
      values.push(q);
      idx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
      SELECT 
        s.id AS uid,
        s.student_id AS "studentId",
        s.full_name AS name,
        s.class_group_id AS "classGroupId",
        c.name AS "classGroup",
        s.is_active AS "isActive",
        s.deactivated_at AS "deactivatedAt",
        s.created_at AS "createdAt",
        (
          EXISTS(SELECT 1 FROM exam_attempts ea WHERE ea.student_id = s.id) OR
          EXISTS(SELECT 1 FROM remedial_grants rg WHERE rg.student_id = s.id)
        ) AS "hasExamHistory"
      FROM students s
      JOIN class_groups c ON c.id = s.class_group_id
      ${whereClause}
      ORDER BY c.grade_level ASC, c.name ASC, s.full_name ASC
    `;

    const res = await this.databaseService.query(query, values);
    return res.rows;
  }

  async resolveClassGroupId(identifier: string): Promise<string> {
    if (!identifier) {
      throw new BadRequestException('ID atau nama rombel tidak boleh kosong.');
    }
    const clean = identifier.trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);
    if (isUuid) {
      const check = await this.databaseService.query('SELECT id FROM class_groups WHERE id = $1', [clean]);
      if (check.rows.length === 0) {
        throw new NotFoundException(`Rombel dengan ID '${clean}' tidak ditemukan.`);
      }
      return clean;
    }

    const nameCheck = await this.databaseService.query(
      'SELECT id FROM class_groups WHERE LOWER(name) = LOWER($1)',
      [clean],
    );
    if (nameCheck.rows.length === 0) {
      throw new NotFoundException(`Rombel dengan nama '${clean}' tidak ditemukan.`);
    }
    return nameCheck.rows[0].id;
  }

  async createStudent(dto: CreateStudentDto, actorId: string, ip: string) {
    const { studentId } = dto;
    const cleanStudentId = studentId.trim();
    const cleanName = (dto.fullName || dto.name || '').trim();
    if (!cleanName) {
      throw new BadRequestException('Nama lengkap siswa wajib diisi.');
    }
    const normalizedName = cleanName.toLowerCase().replace(/\s+/g, ' ');

    // 1. Verifikasi & resolve rombel tujuan (mendukung UUID maupun nama seperti '4A')
    const resolvedClassGroupId = await this.resolveClassGroupId(dto.classGroupId);
    const classCheck = await this.databaseService.query(
      'SELECT id, name FROM class_groups WHERE id = $1',
      [resolvedClassGroupId],
    );

    // 2. Cek keunikan SATU ID Permanen siswa (student_id UNIQUE)
    const existingId = await this.databaseService.query(
      'SELECT id FROM students WHERE student_id = $1',
      [cleanStudentId],
    );
    if (existingId.rows.length > 0) {
      throw new ConflictException(`SATU ID Siswa '${cleanStudentId}' sudah terdaftar pada siswa lain.`);
    }

    // 3. Simpan data siswa (D-58: Bebas akun/password)
    const res = await this.databaseService.query(
      `INSERT INTO students (class_group_id, student_id, full_name, normalized_name, is_active)
       VALUES ($1, $2, $3, $4, TRUE)
       RETURNING id AS uid, student_id AS "studentId", full_name AS name, class_group_id AS "classGroupId", is_active AS "isActive", created_at AS "createdAt"`,
      [resolvedClassGroupId, cleanStudentId, cleanName, normalizedName],
    );

    const student = res.rows[0];
    await this.logAudit(actorId, 'STUDENT_CREATED', 'students', student.uid, null, student, ip);

    return {
      ...student,
      classGroup: classCheck.rows[0].name,
      hasExamHistory: false,
    };
  }

  async bulkCreateStudents(students: CreateStudentDto[], actorId: string, ip: string) {
    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');
      const createdStudents: any[] = [];

      for (const s of students) {
        const cleanStudentId = s.studentId.trim();
        const cleanName = (s.fullName || s.name || '').trim();
        const normalizedName = cleanName.toLowerCase().replace(/\s+/g, ' ');

        // Resolve class group id
        const resolvedClassGroupId = await this.resolveClassGroupId(s.classGroupId);

        const insRes = await client.query(
          `INSERT INTO students (class_group_id, student_id, full_name, normalized_name, is_active)
           VALUES ($1, $2, $3, $4, TRUE)
           ON CONFLICT (student_id) DO UPDATE 
           SET full_name = EXCLUDED.full_name, normalized_name = EXCLUDED.normalized_name, class_group_id = EXCLUDED.class_group_id, is_active = TRUE
           RETURNING id AS uid, student_id AS "studentId", full_name AS name, class_group_id AS "classGroupId", is_active AS "isActive"`,
          [resolvedClassGroupId, cleanStudentId, cleanName, normalizedName],
        );
        createdStudents.push(insRes.rows[0]);
      }

      await client.query('COMMIT');
      await this.logAudit(actorId, 'STUDENT_BULK_CREATED', 'students', createdStudents[0]?.uid, null, {
        totalImported: createdStudents.length,
      }, ip);

      return {
        message: `Berhasil mengimpor ${createdStudents.length} siswa.`,
        students: createdStudents,
      };
    } catch (err: any) {
      await client.query('ROLLBACK');
      throw new BadRequestException(`Gagal mengimpor siswa massal: ${err.message}`);
    } finally {
      client.release();
    }
  }

  async copyRoster(dto: CopyRosterDto, actorId: string, ip: string) {
    const resolvedSourceId = await this.resolveClassGroupId(dto.sourceClassGroupId);
    const resolvedTargetId = await this.resolveClassGroupId(dto.targetClassGroupId);

    if (resolvedSourceId === resolvedTargetId) {
      throw new BadRequestException('Rombel asal dan rombel tujuan tidak boleh sama.');
    }

    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');

      // Ambil rombel tujuan
      const targetClassRes = await client.query('SELECT name FROM class_groups WHERE id = $1', [resolvedTargetId]);
      if (targetClassRes.rows.length === 0) {
        throw new NotFoundException('Rombel tujuan tidak ditemukan.');
      }
      const targetClassName = targetClassRes.rows[0].name;

      // Ambil seluruh siswa aktif di rombel asal
      const sourceStudents = await client.query(
        'SELECT id, student_id, full_name, normalized_name FROM students WHERE class_group_id = $1 AND is_active = TRUE',
        [resolvedSourceId],
      );

      if (sourceStudents.rows.length === 0) {
        throw new BadRequestException('Rombel asal tidak memiliki siswa aktif untuk disalin.');
      }

      let copiedCount = 0;
      for (const s of sourceStudents.rows) {
        // Generate student_id baru untuk rombel tujuan (misal STD-2026-4A01)
        const newStudentId = `${s.student_id}-${targetClassName}`;

        await client.query(
          `INSERT INTO students (class_group_id, student_id, full_name, normalized_name, is_active)
           VALUES ($1, $2, $3, $4, TRUE)
           ON CONFLICT (student_id) DO NOTHING`,
          [resolvedTargetId, newStudentId, s.full_name, s.normalized_name],
        );
        copiedCount++;
      }

      await client.query('COMMIT');
      await this.logAudit(actorId, 'ROSTER_COPIED', 'students', resolvedSourceId, {
        sourceClassGroupId: resolvedSourceId,
        targetClassGroupId: resolvedTargetId,
      }, { copiedCount }, ip);

      return {
        message: `Berhasil menyalin ${copiedCount} siswa ke rombel ${targetClassName}.`,
        copiedCount,
      };
    } catch (err: any) {
      await client.query('ROLLBACK');
      throw new BadRequestException(`Gagal menyalin roster siswa: ${err.message}`);
    } finally {
      client.release();
    }
  }

  async moveStudents(dto: MoveStudentsDto, actorId: string, ip: string) {
    const { studentUids, targetClassGroupId } = dto;
    if (!studentUids || studentUids.length === 0) {
      throw new BadRequestException('Daftar siswa yang akan dipindahkan tidak boleh kosong.');
    }

    const resolvedTargetId = await this.resolveClassGroupId(targetClassGroupId);
    const targetClassRes = await this.databaseService.query('SELECT name FROM class_groups WHERE id = $1', [resolvedTargetId]);
    const targetClassName = targetClassRes.rows[0]?.name || targetClassGroupId;

    const updateRes = await this.databaseService.query(
      `UPDATE students 
       SET class_group_id = $1, updated_at = NOW() 
       WHERE id = ANY($2::uuid[]) AND is_active = TRUE
       RETURNING id, student_id, full_name`,
      [resolvedTargetId, studentUids],
    );

    await this.logAudit(actorId, 'STUDENTS_MOVED', 'students', resolvedTargetId, {
      studentUids,
    }, {
      targetClassGroupId: resolvedTargetId,
      targetClassName,
      movedCount: updateRes.rowCount,
    }, ip);

    return {
      movedCount: updateRes.rowCount,
      targetClassGroupId: resolvedTargetId,
      targetClassName,
      message: `${updateRes.rowCount} siswa berhasil dipindahkan ke Kelas ${targetClassName}.`,
    };
  }

  async updateStudent(id: string, dto: UpdateStudentDto, actorId: string, ip: string) {
    const checkRes = await this.databaseService.query(
      'SELECT id, student_id, full_name, class_group_id, is_active FROM students WHERE id = $1',
      [id],
    );

    if (checkRes.rows.length === 0) {
      throw new NotFoundException('Data siswa tidak ditemukan.');
    }

    const before = checkRes.rows[0];
    const updates: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (dto.classGroupId) {
      const resolvedClassId = await this.resolveClassGroupId(dto.classGroupId);
      updates.push(`class_group_id = $${idx++}`);
      values.push(resolvedClassId);
    }

    if (dto.studentId) {
      // Cek keunikan student_id
      const idCheck = await this.databaseService.query(
        'SELECT id FROM students WHERE student_id = $1 AND id != $2',
        [dto.studentId.trim(), id],
      );
      if (idCheck.rows.length > 0) {
        throw new ConflictException(`studentId '${dto.studentId}' sudah digunakan.`);
      }
      updates.push(`student_id = $${idx++}`);
      values.push(dto.studentId.trim());
    }

    if (dto.fullName) {
      const cleanName = dto.fullName.trim();
      const normalized = cleanName.toLowerCase().replace(/\s+/g, ' ');
      updates.push(`full_name = $${idx++}`);
      values.push(cleanName);
      updates.push(`normalized_name = $${idx++}`);
      values.push(normalized);
    }

    if (dto.isActive !== undefined) {
      updates.push(`is_active = $${idx++}`);
      values.push(dto.isActive);
      if (!dto.isActive) {
        updates.push(`deactivated_at = NOW()`);
      } else {
        updates.push(`deactivated_at = NULL`);
      }
    }

    if (updates.length === 0) {
      return before;
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const res = await this.databaseService.query(
      `UPDATE students SET ${updates.join(', ')} WHERE id = $${idx}
       RETURNING id AS uid, student_id AS "studentId", full_name AS name, class_group_id AS "classGroupId", is_active AS "isActive"`,
      values,
    );

    const after = res.rows[0];
    await this.logAudit(actorId, 'STUDENT_UPDATED', 'students', id, before, after, ip);
    return after;
  }

  /**
   * Penghapusan Bersyarat Siswa (D-62 merevisi D-51)
   * Riwayat = 0 -> Hard delete fisik
   * Riwayat >= 1 -> Soft delete (is_active = FALSE, deactivated_at = NOW())
   */
  async deleteStudent(id: string, actorId: string, ip: string) {
    const studentRes = await this.databaseService.query(
      'SELECT id, student_id, full_name FROM students WHERE id = $1',
      [id],
    );

    if (studentRes.rows.length === 0) {
      throw new NotFoundException('Data siswa tidak ditemukan.');
    }

    const student = studentRes.rows[0];

    // Cek apakah siswa memiliki riwayat ujian atau remedial (D-62)
    const historyRes = await this.databaseService.query(
      `SELECT 
         EXISTS(SELECT 1 FROM exam_attempts WHERE student_id = $1) OR
         EXISTS(SELECT 1 FROM remedial_grants WHERE student_id = $1) AS has_history`,
      [id],
    );

    const hasHistory = historyRes.rows[0]?.has_history;

    if (hasHistory) {
      // Kondisi 2: Siswa memiliki riwayat -> Wajib Soft Delete
      await this.databaseService.query(
        'UPDATE students SET is_active = FALSE, deactivated_at = NOW(), updated_at = NOW() WHERE id = $1',
        [id],
      );

      await this.logAudit(actorId, 'STUDENT_SOFT_DELETED', 'students', id, student, { is_active: false }, ip);

      return {
        mode: 'SOFT_DELETE',
        message: 'Siswa memiliki riwayat ujian. Akun dinonaktifkan (Soft Delete) demi menjaga arsip nilai.',
      };
    } else {
      // Kondisi 1: Siswa belum memiliki riwayat -> Hard Delete fisik
      await this.databaseService.query('DELETE FROM students WHERE id = $1', [id]);

      await this.logAudit(actorId, 'STUDENT_HARD_DELETED', 'students', id, student, null, ip);

      return {
        mode: 'HARD_DELETE',
        message: 'Siswa belum memiliki riwayat ujian. Data berhasil dihapus permanen (Hard Delete).',
      };
    }
  }

  // ==========================================================================
  // 4. MANAJEMEN MATA PELAJARAN (SUBJECTS)
  // ==========================================================================

  async getSubjects() {
    const res = await this.databaseService.query(
      `SELECT 
         s.id, 
         s.name, 
         s.is_active AS "isActive",
         COUNT(DISTINCT q.id)::int AS "questionCount",
         COUNT(DISTINCT e.id)::int AS "examCount"
       FROM subjects s
       LEFT JOIN questions q ON q.subject_id = s.id AND q.is_active = TRUE
       LEFT JOIN exams e ON e.subject_id = s.id AND e.is_archived = FALSE
       GROUP BY s.id, s.name, s.is_active
       ORDER BY s.name ASC`,
    );

    return res.rows;
  }

  async createSubject(dto: CreateSubjectDto, actorId: string, ip: string) {
    const cleanName = dto.name.trim();
    const existing = await this.databaseService.query(
      'SELECT id FROM subjects WHERE LOWER(name) = LOWER($1)',
      [cleanName],
    );

    if (existing.rows.length > 0) {
      throw new ConflictException(`Mata pelajaran '${cleanName}' sudah terdaftar.`);
    }

    const res = await this.databaseService.query(
      `INSERT INTO subjects (name, is_active)
       VALUES ($1, TRUE)
       RETURNING id, name, is_active AS "isActive"`,
      [cleanName],
    );

    const sub = res.rows[0];
    await this.logAudit(actorId, 'SUBJECT_CREATED', 'subjects', sub.id, null, sub, ip);

    return {
      ...sub,
      questionCount: 0,
      examCount: 0,
    };
  }

  // ==========================================================================
  // 5. MANAJEMEN PENGATURAN SEKOLAH & SESI (W20 — D-61, D-69)
  // ==========================================================================

  async getSettings() {
    const profileRes = await this.databaseService.query(
      'SELECT school_name, timezone, logo_path, updated_at FROM school_profile WHERE is_singleton = TRUE',
    );
    const sessionRes = await this.databaseService.query(
      'SELECT lock_time, is_manually_closed, updated_at FROM operational_sessions WHERE is_singleton = TRUE',
    );

    const profile = profileRes.rows[0] || { school_name: 'SDIT Al-Farih', timezone: 'Asia/Makassar' };
    const session = sessionRes.rows[0] || { lock_time: '16:00:00', is_manually_closed: false };

    let sessionStatus: 'OPEN' | 'LOCKED_MANUAL' | 'LOCKED_AUTO' = 'OPEN';
    if (session.is_manually_closed) {
      sessionStatus = 'LOCKED_MANUAL';
    }

    return {
      schoolName: profile.school_name,
      timezone: profile.timezone,
      logoPath: profile.logo_path,
      schoolLogo: profile.logo_path,
      lockTime: session.lock_time,
      isManuallyClosed: session.is_manually_closed,
      sessionStatus,
      updatedAt: profile.updated_at,
    };
  }

  async updateSettings(dto: UpdateSettingsDto, actorId: string, ip: string) {
    if (dto.schoolName || dto.timezone) {
      const updates: string[] = ['updated_by = $1', 'updated_at = NOW()'];
      const values: any[] = [actorId];
      let idx = 2;

      if (dto.schoolName) {
        updates.push(`school_name = $${idx++}`);
        values.push(dto.schoolName.trim());
      }
      if (dto.timezone) {
        updates.push(`timezone = $${idx++}`);
        values.push(dto.timezone.trim());
      }

      await this.databaseService.query(
        `UPDATE school_profile SET ${updates.join(', ')} WHERE is_singleton = TRUE`,
        values,
      );
    }

    if (dto.lockTime !== undefined || dto.isManuallyClosed !== undefined) {
      const updates: string[] = ['updated_by = $1', 'updated_at = NOW()'];
      const values: any[] = [actorId];
      let idx = 2;

      if (dto.lockTime !== undefined) {
        updates.push(`lock_time = $${idx++}`);
        values.push(dto.lockTime);
      }
      if (dto.isManuallyClosed !== undefined) {
        updates.push(`is_manually_closed = $${idx++}`);
        values.push(dto.isManuallyClosed);
      }

      await this.databaseService.query(
        `UPDATE operational_sessions SET ${updates.join(', ')} WHERE is_singleton = TRUE`,
        values,
      );
    }

    await this.logAudit(actorId, 'SETTINGS_UPDATED', 'school_profile', null, null, dto, ip);
    return this.getSettings();
  }

  // ==========================================================================
  // HELPER AUDIT LOGGING (D-59)
  // ==========================================================================

  private async logAudit(
    actorId: string | null,
    action: string,
    entityType: string,
    entityId: string | null,
    before: any,
    after: any,
    ip: string,
  ) {
    try {
      await this.databaseService.query(
        `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, payload_before, payload_after, ip_address)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          actorId,
          action,
          entityType,
          entityId,
          before ? JSON.stringify(before) : null,
          after ? JSON.stringify(after) : null,
          ip || '127.0.0.1',
        ],
      );
    } catch (err: any) {
      this.logger.error(`Gagal mencatat audit log: ${err.message}`);
    }
  }
}
