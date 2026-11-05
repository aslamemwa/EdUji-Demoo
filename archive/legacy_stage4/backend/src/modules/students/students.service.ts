import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../../database/database.service';
import { BulkCreateStudentDto } from './dto/bulk-create-student.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { VerifyIdentityDto } from './dto/verify-identity.dto';

export interface FailedAttemptRecord {
  count: number;
  lockedUntil: number;
  lastAttemptAt: number;
}

@Injectable()
export class StudentsService {
  /**
   * Network-agnostic brute-force tracking per student tuple:
   * key = `${class_group_id}:${student_id.toLowerCase()}`
   */
  private readonly failedAttempts = new Map<string, FailedAttemptRecord>();

  constructor(
    private readonly db: DatabaseService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Auto-normalisasi nama siswa sesuai aturan D-58:
   * Trim, lowercase, and collapse multiple consecutive whitespace to single space.
   */
  normalizeName(name: string): string {
    return name.trim().toLowerCase().replace(/\s+/g, ' ');
  }

  private sweepExpiredThrottleEntries(): void {
    const now = Date.now();
    for (const [key, record] of this.failedAttempts.entries()) {
      // Hapus entri jika masa cooldown sudah lewat dan tidak ada aktivitas selama 10 menit
      if (now > record.lockedUntil && now - record.lastAttemptAt > 10 * 60 * 1000) {
        this.failedAttempts.delete(key);
      }
    }
    // Safety cap: Jika Map membengkak di luar batas wajar (> 1000 entri), bersihkan seluruh entri yang tidak terkunci
    if (this.failedAttempts.size > 1000) {
      for (const [key, record] of this.failedAttempts.entries()) {
        if (now > record.lockedUntil) {
          this.failedAttempts.delete(key);
        }
      }
    }
  }

  /**
   * Mencatat kegagalan verifikasi kredensial untuk rate limiting 5 percobaan per 60 detik sesuai SECURITY.md (Poin 11).
   */
  private recordFailedAttempt(trackerKey: string): void {
    const now = Date.now();
    const current = this.failedAttempts.get(trackerKey);

    // Reset hitungan jika percobaan sebelumnya sudah lewat dari 60 detik yang lalu (sliding window 60 detik)
    const isWindowExpired = !current || (now - current.lastAttemptAt > 60 * 1000);
    const count = isWindowExpired ? 1 : current.count + 1;

    if (count >= 5) {
      this.failedAttempts.set(trackerKey, {
        count: 0,
        lockedUntil: now + 60 * 1000, // Cooldown 60 detik (5 percobaan per menit per SECURITY.md)
        lastAttemptAt: now,
      });
    } else {
      this.failedAttempts.set(trackerKey, {
        count: count,
        lockedUntil: 0,
        lastAttemptAt: now,
      });
    }
  }

  // ============================================================================
  // VERIFIKASI IDENTITAS SISWA (ST4-04)
  // ============================================================================
  async verifyIdentity(dto: VerifyIdentityDto) {
    // 0. Sweep expired throttle entries to prevent memory leaks
    this.sweepExpiredThrottleEntries();

    const studentIdClean = dto.student_id.trim().toLowerCase();
    const trackerKey = `${dto.class_group_id}:${studentIdClean}`;

    // 1. Check brute-force cooldown
    const record = this.failedAttempts.get(trackerKey);
    if (record && Date.now() < record.lockedUntil) {
      throw new HttpException(
        {
          statusCode: 429,
          message: 'TOO_MANY_ATTEMPTS',
          error: 'Too Many Requests',
          retry_after_seconds: Math.ceil((record.lockedUntil - Date.now()) / 1000),
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const normalizedInput = this.normalizeName(dto.full_name);

    const { rows } = await this.db.query(
      `SELECT s.id, s.student_id, s.full_name, s.normalized_name, s.class_group_id, s.is_active,
              cg.name AS class_name
       FROM students s
       JOIN class_groups cg ON cg.id = s.class_group_id
       WHERE s.class_group_id = $1 AND lower(s.student_id) = lower($2)
       LIMIT 1`,
      [dto.class_group_id, dto.student_id.trim()],
    );

    if (rows.length === 0) {
      // Catat kegagalan kredensial untuk mencegah brute force student ID (Poin 11)
      this.recordFailedAttempt(trackerKey);
      throw new NotFoundException({
        statusCode: 404,
        message: 'STUDENT_NOT_FOUND',
        error: 'Not Found',
      });
    }

    const student = rows[0];

    // Soft delete check (D-62)
    if (!student.is_active) {
      throw new ForbiddenException({
        statusCode: 403,
        message: 'STUDENT_DEACTIVATED',
        error: 'Forbidden',
      });
    }

    // Name match verification
    if (student.normalized_name !== normalizedInput) {
      // Catat kegagalan nama tidak cocok (Poin 11)
      this.recordFailedAttempt(trackerKey);

      throw new BadRequestException({
        statusCode: 400,
        message: 'NAME_MISMATCH',
        error: 'Bad Request',
      });
    }

    // On successful verification, clear failure tracker
    this.failedAttempts.delete(trackerKey);

    // Network-agnostic Identity Token (4 hours)
    const payload = {
      sub: student.id,
      student_uid: student.id,
      student_id: student.student_id,
      class_group_id: student.class_group_id,
      class_name: student.class_name,
      full_name: student.full_name,
      role: 'STUDENT',
      type: 'identity',
    };

    const identityToken = this.jwtService.sign(payload, {
      expiresIn: '4h',
    });

    return {
      success: true,
      data: {
        student_uid: student.id,
        student_id: student.student_id,
        full_name: student.full_name,
        class_group: student.class_name,
        identity_token: identityToken,
      },
    };
  }

  // ============================================================================
  // MANAJEMEN ROSTER SISWA ADMIN (ST4-05)
  // ============================================================================
  async getStudents(query: {
    class_group_id?: string;
    search?: string;
    include_inactive?: boolean;
  }) {
    const conditions: string[] = ['1=1'];
    const values: any[] = [];
    let idx = 1;

    if (!query.include_inactive) {
      conditions.push(`s.is_active = TRUE`);
    }

    if (query.class_group_id) {
      conditions.push(`s.class_group_id = $${idx++}`);
      values.push(query.class_group_id);
    }

    if (query.search && query.search.trim().length > 0) {
      conditions.push(
        `(s.student_id ILIKE $${idx} OR s.full_name ILIKE $${idx} OR s.normalized_name ILIKE $${idx})`,
      );
      values.push(`%${query.search.trim()}%`);
      idx++;
    }

    const sql = `
      SELECT s.id, s.student_id, s.class_group_id, s.full_name, s.normalized_name,
             s.is_active, s.deactivated_at, s.created_at, s.updated_at,
             cg.name AS class_name, cg.grade_level
      FROM students s
      JOIN class_groups cg ON cg.id = s.class_group_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY cg.grade_level ASC, cg.name ASC, s.student_id ASC
    `;

    const { rows } = await this.db.query(sql, values);
    return rows;
  }

  async createStudent(dto: CreateStudentDto) {
    const trimmedStudentId = dto.student_id.trim();
    const trimmedFullName = dto.full_name.trim();

    const { rows: classExists } = await this.db.query(
      `SELECT id FROM class_groups WHERE id = $1`,
      [dto.class_group_id],
    );
    if (classExists.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Kelas tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const { rows: existing } = await this.db.query(
      `SELECT id FROM students WHERE lower(student_id) = lower($1) LIMIT 1`,
      [trimmedStudentId],
    );
    if (existing.length > 0) {
      throw new ConflictException({
        statusCode: 409,
        message: 'Nomor Siswa (student_id) sudah terdaftar.',
        error: 'Conflict',
      });
    }

    const normalizedName = this.normalizeName(trimmedFullName);

    const { rows } = await this.db.query(
      `INSERT INTO students (student_id, class_group_id, full_name, normalized_name)
       VALUES ($1, $2, $3, $4)
       RETURNING id, student_id, class_group_id, full_name, normalized_name, is_active, created_at, updated_at`,
      [trimmedStudentId, dto.class_group_id, trimmedFullName, normalizedName],
    );

    return rows[0];
  }

  async bulkCreateStudents(dto: BulkCreateStudentDto) {
    const { rows: classExists } = await this.db.query(
      `SELECT id FROM class_groups WHERE id = $1`,
      [dto.class_group_id],
    );
    if (classExists.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Kelas tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const pool = this.db.getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      const inserted = [];

      for (const item of dto.students) {
        const trimmedStudentId = item.student_id.trim();
        const trimmedFullName = item.full_name.trim();
        const normalizedName = this.normalizeName(trimmedFullName);

        const res = await client.query(
          `INSERT INTO students (student_id, class_group_id, full_name, normalized_name)
           VALUES ($1, $2, $3, $4)
           RETURNING id, student_id, class_group_id, full_name, normalized_name, is_active, created_at, updated_at`,
          [trimmedStudentId, dto.class_group_id, trimmedFullName, normalizedName],
        );
        inserted.push(res.rows[0]);
      }

      await client.query('COMMIT');
      return inserted;
    } catch (err: any) {
      await client.query('ROLLBACK');
      if (err.code === '23505') {
        throw new ConflictException({
          statusCode: 409,
          message: 'DUPLICATE_STUDENT_ID',
          error: 'Terdapat duplikasi student_id pada database atau daftar siswa yang dikirim.',
        });
      }
      throw err;
    } finally {
      client.release();
    }
  }

  async updateStudent(id: string, dto: UpdateStudentDto) {
    const { rows: existing } = await this.db.query(
      `SELECT id, student_id, class_group_id, full_name, normalized_name, is_active
       FROM students WHERE id = $1`,
      [id],
    );

    if (existing.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Siswa tidak ditemukan.',
        error: 'Not Found',
      });
    }

    if (dto.class_group_id) {
      const { rows: classExists } = await this.db.query(
        `SELECT id FROM class_groups WHERE id = $1`,
        [dto.class_group_id],
      );
      if (classExists.length === 0) {
        throw new NotFoundException({
          statusCode: 404,
          message: 'Kelas baru tidak ditemukan.',
          error: 'Not Found',
        });
      }
    }

    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (dto.full_name !== undefined) {
      const trimmedFullName = dto.full_name.trim();
      const normalized = this.normalizeName(trimmedFullName);
      fields.push(`full_name = $${idx++}`);
      values.push(trimmedFullName);
      fields.push(`normalized_name = $${idx++}`);
      values.push(normalized);
    }

    if (dto.class_group_id !== undefined) {
      fields.push(`class_group_id = $${idx++}`);
      values.push(dto.class_group_id);
    }

    if (dto.is_active !== undefined) {
      fields.push(`is_active = $${idx++}`);
      values.push(dto.is_active);
      if (dto.is_active === false) {
        fields.push(`deactivated_at = NOW()`);
      } else {
        fields.push(`deactivated_at = NULL`);
      }
    }

    if (fields.length === 0) {
      return existing[0];
    }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const query = `
      UPDATE students
      SET ${fields.join(', ')}
      WHERE id = $${idx}
      RETURNING id, student_id, class_group_id, full_name, normalized_name, is_active, deactivated_at, created_at, updated_at
    `;

    const { rows } = await this.db.query(query, values);
    return rows[0];
  }

  // ============================================================================
  // PENGHAPUSAN SISWA BERSYARAT D-62 (CONDITIONAL STUDENT ROSTERING)
  // ============================================================================
  async deleteStudent(id: string) {
    const { rows: existing } = await this.db.query(
      `SELECT id, student_id, full_name, is_active FROM students WHERE id = $1`,
      [id],
    );

    if (existing.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Siswa tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const { rows: history } = await this.db.query(
      `SELECT 
         (SELECT COUNT(*)::int FROM exam_attempts WHERE student_id = $1) AS attempts_count,
         (SELECT COUNT(*)::int FROM remedial_grants WHERE student_id = $1) AS grants_count`,
      [id],
    );

    const attemptsCount = Number(history[0]?.attempts_count ?? 0);
    const grantsCount = Number(history[0]?.grants_count ?? 0);
    const totalHistory = attemptsCount + grantsCount;

    if (totalHistory > 0) {
      // Cabang A: Memiliki riwayat -> SOFT DELETE (D-62)
      await this.db.query(
        `UPDATE students
         SET is_active = FALSE, deactivated_at = NOW(), updated_at = NOW()
         WHERE id = $1`,
        [id],
      );

      return {
        success: true,
        action: 'DEACTIVATED',
        message: 'Siswa dinonaktifkan karena memiliki riwayat ujian (D-62).',
      };
    }

    // Cabang B: Nol riwayat -> HARD DELETE
    await this.db.query(`DELETE FROM students WHERE id = $1`, [id]);

    return {
      success: true,
      action: 'DELETED',
      message: 'Siswa berhasil dihapus permanen dari master data.',
    };
  }

  /** Testing helper: resets failure tracking map */
  clearFailedAttempts(): void {
    this.failedAttempts.clear();
  }

  /** Testing helper: inspects failure tracking map */
  getFailedAttemptsMap(): Map<string, FailedAttemptRecord> {
    return this.failedAttempts;
  }

  // ============================================================================
  // DISCOVERY ENDPOINTS UNTUK KLIEN SISWA ANDROID (A02, A03, A03B - ST4-13)
  // ============================================================================
  async getPublicClasses() {
    const { rows } = await this.db.query(
      `SELECT id, name, grade_level
       FROM class_groups
       ORDER BY grade_level ASC, name ASC`,
    );
    return rows;
  }

  async getPublicRoster(classGroupId: string) {
    const { rows } = await this.db.query(
      `SELECT s.id, s.full_name, cg.name AS class_name
       FROM students s
       JOIN class_groups cg ON cg.id = s.class_group_id
       WHERE s.class_group_id = $1 AND s.is_active = TRUE
       ORDER BY s.full_name ASC, s.id ASC`,
      [classGroupId],
    );
    return rows;
  }
}
