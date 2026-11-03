import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { DatabaseService } from '../../database/database.service';
import { CreateClassGroupDto } from './dto/create-class-group.dto';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateClassGroupDto } from './dto/update-class-group.dto';
import { UpdateSchoolProfileDto } from './dto/update-school-profile.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class MasterDataService {
  constructor(private readonly db: DatabaseService) {}

  // ============================================================================
  // 1. PROFIL SEKOLAH (SINGLETON)
  // ============================================================================
  async getSchoolProfile() {
    const { rows } = await this.db.query(
      `SELECT id, school_name, timezone, logo_path, updated_at, updated_by
       FROM school_profile
       WHERE is_singleton = TRUE
       LIMIT 1`,
    );

    if (rows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Profil sekolah belum diinisialisasi.',
        error: 'Not Found',
      });
    }

    return rows[0];
  }

  async updateSchoolProfile(dto: UpdateSchoolProfileDto, updatedByUserId?: string) {
    await this.getSchoolProfile();

    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (dto.school_name !== undefined) {
      fields.push(`school_name = $${idx++}`);
      values.push(dto.school_name.trim());
    }
    if (dto.timezone !== undefined) {
      fields.push(`timezone = $${idx++}`);
      values.push(dto.timezone.trim());
    }
    if (dto.logo_path !== undefined) {
      fields.push(`logo_path = $${idx++}`);
      values.push(dto.logo_path ? dto.logo_path.trim() : null);
    }
    if (updatedByUserId) {
      fields.push(`updated_by = $${idx++}`);
      values.push(updatedByUserId);
    }

    if (fields.length === 0) {
      return this.getSchoolProfile();
    }

    fields.push(`updated_at = NOW()`);

    const query = `
      UPDATE school_profile
      SET ${fields.join(', ')}
      WHERE is_singleton = TRUE
      RETURNING id, school_name, timezone, logo_path, updated_at, updated_by
    `;

    const { rows } = await this.db.query(query, values);
    return rows[0];
  }

  // ============================================================================
  // 2. KELOMPOK KELAS (CLASS GROUPS)
  // ============================================================================
  async getClassGroups() {
    const { rows } = await this.db.query(
      `SELECT cg.id, cg.name, cg.grade_level, cg.created_at, cg.updated_at,
              COUNT(s.id) FILTER (WHERE s.is_active = TRUE)::int AS student_count
       FROM class_groups cg
       LEFT JOIN students s ON s.class_group_id = cg.id
       GROUP BY cg.id
       ORDER BY cg.grade_level ASC, cg.name ASC`,
    );
    return rows;
  }

  async getClassGroupById(id: string) {
    const { rows } = await this.db.query(
      `SELECT id, name, grade_level, created_at, updated_at
       FROM class_groups
       WHERE id = $1`,
      [id],
    );

    if (rows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Kelas tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const { rows: studentRows } = await this.db.query(
      `SELECT id, student_id, full_name, normalized_name, is_active
       FROM students
       WHERE class_group_id = $1 AND is_active = TRUE
       ORDER BY student_id ASC`,
      [id],
    );

    return {
      ...rows[0],
      students: studentRows,
    };
  }

  async createClassGroup(dto: CreateClassGroupDto) {
    const trimmedName = dto.name.trim();

    const { rows: existing } = await this.db.query(
      `SELECT id FROM class_groups WHERE lower(name) = lower($1) LIMIT 1`,
      [trimmedName],
    );

    if (existing.length > 0) {
      throw new ConflictException({
        statusCode: 409,
        message: 'Nama kelas sudah digunakan.',
        error: 'Conflict',
      });
    }

    const { rows } = await this.db.query(
      `INSERT INTO class_groups (name, grade_level)
       VALUES ($1, $2)
       RETURNING id, name, grade_level, created_at, updated_at`,
      [trimmedName, dto.grade_level],
    );

    return rows[0];
  }

  async updateClassGroup(id: string, dto: UpdateClassGroupDto) {
    const { rows: existing } = await this.db.query(
      `SELECT id, name, grade_level FROM class_groups WHERE id = $1`,
      [id],
    );

    if (existing.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Kelas tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (dto.name !== undefined) {
      const trimmedName = dto.name.trim();
      const { rows: conflict } = await this.db.query(
        `SELECT id FROM class_groups WHERE lower(name) = lower($1) AND id <> $2 LIMIT 1`,
        [trimmedName, id],
      );
      if (conflict.length > 0) {
        throw new ConflictException({
          statusCode: 409,
          message: 'Nama kelas sudah digunakan.',
          error: 'Conflict',
        });
      }
      fields.push(`name = $${idx++}`);
      values.push(trimmedName);
    }

    if (dto.grade_level !== undefined) {
      fields.push(`grade_level = $${idx++}`);
      values.push(dto.grade_level);
    }

    if (fields.length === 0) {
      return existing[0];
    }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const query = `
      UPDATE class_groups
      SET ${fields.join(', ')}
      WHERE id = $${idx}
      RETURNING id, name, grade_level, created_at, updated_at
    `;

    const { rows } = await this.db.query(query, values);
    return rows[0];
  }

  async deleteClassGroup(id: string) {
    const { rows: existing } = await this.db.query(
      `SELECT id FROM class_groups WHERE id = $1`,
      [id],
    );

    if (existing.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Kelas tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const { rows: studentCount } = await this.db.query(
      `SELECT COUNT(*)::int AS count FROM students WHERE class_group_id = $1`,
      [id],
    );

    if (studentCount[0].count > 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'CLASS_NOT_EMPTY',
        error: 'Tidak dapat menghapus kelas yang masih memiliki siswa.',
      });
    }

    const { rows: accessCount } = await this.db.query(
      `SELECT COUNT(*)::int AS count FROM exam_class_accesses WHERE class_group_id = $1`,
      [id],
    );

    if (accessCount[0].count > 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'CLASS_IN_USE',
        error: 'Tidak dapat menghapus kelas yang terdaftar dalam akses ujian.',
      });
    }

    await this.db.query(`DELETE FROM class_groups WHERE id = $1`, [id]);
    return { success: true, message: 'Kelas berhasil dihapus.' };
  }

  // ============================================================================
  // 3. MATA PELAJARAN (SUBJECTS)
  // ============================================================================
  async getSubjects() {
    const { rows } = await this.db.query(
      `SELECT id, name, is_active, created_at, updated_at
       FROM subjects
       ORDER BY name ASC`,
    );
    return rows;
  }

  async createSubject(dto: CreateSubjectDto) {
    const trimmedName = dto.name.trim();

    const { rows: existing } = await this.db.query(
      `SELECT id FROM subjects WHERE lower(name) = lower($1) LIMIT 1`,
      [trimmedName],
    );

    if (existing.length > 0) {
      throw new ConflictException({
        statusCode: 409,
        message: 'Nama mata pelajaran sudah digunakan.',
        error: 'Conflict',
      });
    }

    const isActive = dto.is_active !== undefined ? dto.is_active : true;

    const { rows } = await this.db.query(
      `INSERT INTO subjects (name, is_active)
       VALUES ($1, $2)
       RETURNING id, name, is_active, created_at, updated_at`,
      [trimmedName, isActive],
    );

    return rows[0];
  }

  async updateSubject(id: string, dto: UpdateSubjectDto) {
    const { rows: existing } = await this.db.query(
      `SELECT id FROM subjects WHERE id = $1`,
      [id],
    );

    if (existing.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Mata pelajaran tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (dto.name !== undefined) {
      const trimmedName = dto.name.trim();
      const { rows: conflict } = await this.db.query(
        `SELECT id FROM subjects WHERE lower(name) = lower($1) AND id <> $2 LIMIT 1`,
        [trimmedName, id],
      );
      if (conflict.length > 0) {
        throw new ConflictException({
          statusCode: 409,
          message: 'Nama mata pelajaran sudah digunakan.',
          error: 'Conflict',
        });
      }
      fields.push(`name = $${idx++}`);
      values.push(trimmedName);
    }

    if (dto.is_active !== undefined) {
      fields.push(`is_active = $${idx++}`);
      values.push(dto.is_active);
    }

    if (fields.length === 0) {
      const { rows } = await this.db.query(`SELECT id, name, is_active, created_at, updated_at FROM subjects WHERE id = $1`, [id]);
      return rows[0];
    }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const query = `
      UPDATE subjects
      SET ${fields.join(', ')}
      WHERE id = $${idx}
      RETURNING id, name, is_active, created_at, updated_at
    `;

    const { rows } = await this.db.query(query, values);
    return rows[0];
  }

  async deleteSubject(id: string) {
    const { rows: existing } = await this.db.query(
      `SELECT id FROM subjects WHERE id = $1`,
      [id],
    );

    if (existing.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Mata pelajaran tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const { rows: questionCount } = await this.db.query(
      `SELECT COUNT(*)::int AS count FROM questions WHERE subject_id = $1`,
      [id],
    );

    if (questionCount[0].count > 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'SUBJECT_IN_USE',
        error: 'Tidak dapat menghapus mata pelajaran yang memiliki butir soal.',
      });
    }

    await this.db.query(`DELETE FROM subjects WHERE id = $1`, [id]);
    return { success: true, message: 'Mata pelajaran berhasil dihapus.' };
  }

  // ============================================================================
  // 4. MANAJEMEN AKUN PENGGUNA STAF (ADMIN & GURU)
  // ============================================================================
  async getUsers() {
    const { rows } = await this.db.query(
      `SELECT id, username, email, full_name, role, is_active, must_change_password, token_version, last_login_at, created_at, updated_at
       FROM users
       ORDER BY created_at DESC`,
    );
    return rows;
  }

  async createUser(dto: CreateUserDto) {
    if ((dto.role as string) === 'ADMIN') {
      throw new BadRequestException({
        statusCode: 400,
        message: 'Pembuatan pengguna dengan peran ADMIN dilarang (D-67). Sekolah hanya memiliki satu Administrator.',
        error: 'Bad Request',
      });
    }

    const trimmedUsername = dto.username.trim();
    const trimmedEmail = dto.email.trim().toLowerCase();

    const { rows: existing } = await this.db.query(
      `SELECT id FROM users WHERE lower(username) = lower($1) OR lower(email) = lower($2) LIMIT 1`,
      [trimmedUsername, trimmedEmail],
    );

    if (existing.length > 0) {
      throw new ConflictException({
        statusCode: 409,
        message: 'Username atau email sudah terdaftar.',
        error: 'Conflict',
      });
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const { rows } = await this.db.query(
      `INSERT INTO users (username, email, password_hash, full_name, role, must_change_password)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       RETURNING id, username, email, full_name, role, is_active, must_change_password, token_version, created_at, updated_at`,
      [trimmedUsername, trimmedEmail, passwordHash, dto.full_name.trim(), dto.role],
    );

    return rows[0];
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    const { rows: existing } = await this.db.query(
      `SELECT id, is_active, token_version FROM users WHERE id = $1`,
      [id],
    );

    if (existing.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Pengguna tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (dto.full_name !== undefined) {
      fields.push(`full_name = $${idx++}`);
      values.push(dto.full_name.trim());
    }

    if (dto.role !== undefined) {
      if ((dto.role as string) === 'ADMIN') {
        throw new BadRequestException({
          statusCode: 400,
          message: 'Pengubahan peran menjadi ADMIN dilarang (D-67).',
          error: 'Bad Request',
        });
      }
      fields.push(`role = $${idx++}`);
      values.push(dto.role);
    }

    if (dto.is_active !== undefined) {
      fields.push(`is_active = $${idx++}`);
      values.push(dto.is_active);

      // Revokasi instan (D-52): Jika dinonaktifkan, naikkan token_version
      if (dto.is_active === false) {
        fields.push(`token_version = token_version + 1`);
      }
    }

    if (dto.password !== undefined && dto.password.length > 0) {
      const passwordHash = await bcrypt.hash(dto.password, 10);
      fields.push(`password_hash = $${idx++}`);
      values.push(passwordHash);
    }

    if (fields.length === 0) {
      const { rows } = await this.db.query(
        `SELECT id, username, email, full_name, role, is_active, must_change_password, token_version, last_login_at, created_at, updated_at
         FROM users WHERE id = $1`,
        [id],
      );
      return rows[0];
    }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const query = `
      UPDATE users
      SET ${fields.join(', ')}
      WHERE id = $${idx}
      RETURNING id, username, email, full_name, role, is_active, must_change_password, token_version, last_login_at, created_at, updated_at
    `;

    const { rows } = await this.db.query(query, values);
    return rows[0];
  }
}
