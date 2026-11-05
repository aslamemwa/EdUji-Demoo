import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CreateExamClassAccessDto } from './dto/create-exam-class-access.dto';
import { EvaluateAccessDto } from './dto/evaluate-access.dto';
import { UpdateExamClassAccessDto } from './dto/update-exam-class-access.dto';

export interface EvaluationResult {
  allowed: boolean;
  action: 'START_FIRST_ATTEMPT' | 'START_REMEDIAL' | 'RESUME' | 'BLOCKED';
  attempt_number: number | null;
  remedial_grant_id: string | null;
  reason: string | null;
}

@Injectable()
export class ExamAccessService {
  constructor(private readonly db: DatabaseService) {}

  // ============================================================================
  // 1. QUERY KONTROL AKSES KELAS
  // ============================================================================
  async getAccessList(query: {
    exam_id?: string;
    class_group_id?: string;
    access_status?: string;
  }) {
    const conditions: string[] = ['1=1'];
    const values: any[] = [];
    let idx = 1;

    if (query.exam_id) {
      conditions.push(`eca.exam_id = $${idx++}`);
      values.push(query.exam_id);
    }

    if (query.class_group_id) {
      conditions.push(`eca.class_group_id = $${idx++}`);
      values.push(query.class_group_id);
    }

    if (query.access_status) {
      conditions.push(`eca.access_status = $${idx++}`);
      values.push(query.access_status);
    }

    const sql = `
      SELECT eca.id, eca.exam_id, eca.class_group_id, eca.access_status,
             eca.auto_open_at, eca.auto_close_at,
             eca.is_manual_override, eca.manual_override_status,
             eca.opened_at, eca.closed_at, eca.completed_at,
             eca.updated_by, eca.created_at, eca.updated_at,
             e.title AS exam_title,
             cg.name AS class_name, cg.grade_level,
             u.full_name AS updated_by_name
      FROM exam_class_accesses eca
      JOIN exams e ON e.id = eca.exam_id
      JOIN class_groups cg ON cg.id = eca.class_group_id
      LEFT JOIN users u ON u.id = eca.updated_by
      WHERE ${conditions.join(' AND ')}
      ORDER BY e.created_at DESC, cg.grade_level ASC, cg.name ASC
    `;

    const { rows } = await this.db.query(sql, values);
    return rows;
  }

  async getAccessById(id: string) {
    const { rows } = await this.db.query(
      `SELECT eca.id, eca.exam_id, eca.class_group_id, eca.access_status,
              eca.auto_open_at, eca.auto_close_at,
              eca.is_manual_override, eca.manual_override_status,
              eca.opened_at, eca.closed_at, eca.completed_at,
              eca.updated_by, eca.created_at, eca.updated_at,
              e.title AS exam_title,
              cg.name AS class_name, cg.grade_level,
              u.full_name AS updated_by_name
       FROM exam_class_accesses eca
       JOIN exams e ON e.id = eca.exam_id
       JOIN class_groups cg ON cg.id = eca.class_group_id
       LEFT JOIN users u ON u.id = eca.updated_by
       WHERE eca.id = $1`,
      [id],
    );

    if (rows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Akses ujian untuk kelas tidak ditemukan.',
        error: 'Not Found',
      });
    }

    return rows[0];
  }

  // ============================================================================
  // 2. PEMBUATAN & PEMBARUAN AKSES (D-30, D-39, D-59)
  // ============================================================================
  async createAccess(dto: CreateExamClassAccessDto, userId: string) {
    const { rows: exam } = await this.db.query(
      `SELECT id FROM exams WHERE id = $1`,
      [dto.exam_id],
    );
    if (exam.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Wadah ujian tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const { rows: classGroup } = await this.db.query(
      `SELECT id FROM class_groups WHERE id = $1`,
      [dto.class_group_id],
    );
    if (classGroup.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Rombel kelas tidak ditemukan.',
        error: 'Not Found',
      });
    }

    if (dto.auto_open_at && dto.auto_close_at) {
      if (new Date(dto.auto_close_at) <= new Date(dto.auto_open_at)) {
        throw new BadRequestException({
          statusCode: 400,
          message: 'auto_close_at harus lebih besar dari auto_open_at.',
          error: 'Bad Request',
        });
      }
    }

    const { rows: existing } = await this.db.query(
      `SELECT id FROM exam_class_accesses WHERE exam_id = $1 AND class_group_id = $2`,
      [dto.exam_id, dto.class_group_id],
    );

    if (existing.length > 0) {
      throw new ConflictException({
        statusCode: 409,
        message: 'Rombel kelas ini sudah terdaftar pada ujian tersebut.',
        error: 'Conflict',
      });
    }

    const { rows } = await this.db.query(
      `INSERT INTO exam_class_accesses (
         exam_id, class_group_id, access_status,
         auto_open_at, auto_close_at,
         is_manual_override, manual_override_status, updated_by
       )
       VALUES ($1, $2, 'NOT_OPEN', $3, $4, FALSE, NULL, $5)
       RETURNING id, exam_id, class_group_id, access_status,
                 auto_open_at, auto_close_at,
                 is_manual_override, manual_override_status,
                 opened_at, closed_at, completed_at, updated_by, created_at, updated_at`,
      [
        dto.exam_id,
        dto.class_group_id,
        dto.auto_open_at ? new Date(dto.auto_open_at) : null,
        dto.auto_close_at ? new Date(dto.auto_close_at) : null,
        userId,
      ],
    );

    return rows[0];
  }

  async updateAccess(id: string, dto: UpdateExamClassAccessDto, userId: string) {
    const existing = await this.getAccessById(id);

    const openAt = dto.auto_open_at !== undefined ? dto.auto_open_at : existing.auto_open_at;
    const closeAt = dto.auto_close_at !== undefined ? dto.auto_close_at : existing.auto_close_at;

    if (openAt && closeAt && new Date(closeAt) <= new Date(openAt)) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'auto_close_at harus lebih besar dari auto_open_at.',
        error: 'Bad Request',
      });
    }

    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (dto.access_status !== undefined) {
      fields.push(`access_status = $${idx++}`);
      values.push(dto.access_status);

      if (dto.access_status === 'OPEN') {
        fields.push(`opened_at = COALESCE(opened_at, NOW())`);
      } else if (dto.access_status === 'ACCESS_CLOSED') {
        fields.push(`closed_at = NOW()`);
      } else if (dto.access_status === 'COMPLETED') {
        fields.push(`completed_at = NOW()`);
      }
    }

    if (dto.auto_open_at !== undefined) {
      fields.push(`auto_open_at = $${idx++}`);
      values.push(dto.auto_open_at ? new Date(dto.auto_open_at) : null);
    }

    if (dto.auto_close_at !== undefined) {
      fields.push(`auto_close_at = $${idx++}`);
      values.push(dto.auto_close_at ? new Date(dto.auto_close_at) : null);
    }

    if (fields.length === 0) {
      return existing;
    }

    fields.push(`updated_by = $${idx++}`);
    values.push(userId);
    fields.push(`updated_at = NOW()`);
    values.push(id);

    const query = `
      UPDATE exam_class_accesses
      SET ${fields.join(', ')}
      WHERE id = $${idx}
      RETURNING id, exam_id, class_group_id, access_status,
                auto_open_at, auto_close_at,
                is_manual_override, manual_override_status,
                opened_at, closed_at, completed_at, updated_by, updated_at
    `;

    const { rows } = await this.db.query(query, values);
    return rows[0];
  }

  // ============================================================================
  // 3. OVERRIDE MANUAL ADMIN & RESET OVERRIDE (D-59)
  // ============================================================================
  async overrideAccess(
    id: string,
    overrideStatus: 'FORCE_OPEN' | 'LOCKED_CLOSED',
    userId: string,
  ) {
    await this.getAccessById(id);

    const { rows } = await this.db.query(
      `UPDATE exam_class_accesses
       SET is_manual_override = TRUE,
           manual_override_status = $1,
           updated_by = $2,
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, exam_id, class_group_id, access_status,
                 auto_open_at, auto_close_at,
                 is_manual_override, manual_override_status,
                 updated_by, updated_at`,
      [overrideStatus, userId, id],
    );

    return rows[0];
  }

  async resetOverride(id: string, userId: string) {
    await this.getAccessById(id);

    const { rows } = await this.db.query(
      `UPDATE exam_class_accesses
       SET is_manual_override = FALSE,
           manual_override_status = NULL,
           updated_by = $1,
           updated_at = NOW()
       WHERE id = $2
       RETURNING id, exam_id, class_group_id, access_status,
                 auto_open_at, auto_close_at,
                 is_manual_override, manual_override_status,
                 updated_by, updated_at`,
      [userId, id],
    );

    return rows[0];
  }

  // ============================================================================
  // 4. MESIN EVALUASI AKSES 4-VARIABEL (D-46)
  // ============================================================================
  async evaluateAccess(dto: EvaluateAccessDto): Promise<EvaluationResult> {
    // 1. Variabel 1: Status Siswa & Rombel Kelas
    const { rows: studentRows } = await this.db.query(
      `SELECT id, student_id, class_group_id, full_name, is_active
       FROM students WHERE id = $1`,
      [dto.student_id],
    );

    if (studentRows.length === 0) {
      return {
        allowed: false,
        action: 'BLOCKED',
        attempt_number: null,
        remedial_grant_id: null,
        reason: 'STUDENT_NOT_FOUND',
      };
    }

    const student = studentRows[0];
    if (!student.is_active) {
      return {
        allowed: false,
        action: 'BLOCKED',
        attempt_number: null,
        remedial_grant_id: null,
        reason: 'STUDENT_DEACTIVATED',
      };
    }

    const { rows: accessRows } = await this.db.query(
      `SELECT id, exam_id, class_group_id, access_status,
              auto_open_at, auto_close_at,
              is_manual_override, manual_override_status
       FROM exam_class_accesses
       WHERE exam_id = $1 AND class_group_id = $2`,
      [dto.exam_id, student.class_group_id],
    );

    if (accessRows.length === 0) {
      return {
        allowed: false,
        action: 'BLOCKED',
        attempt_number: null,
        remedial_grant_id: null,
        reason: 'EXAM_NOT_ASSIGNED_TO_CLASS',
      };
    }

    const access = accessRows[0];
    const now = new Date();

    // 2. Variabel 2: Status Akses Kelas (ExamClassAccess & D-59 Override)
    if (access.is_manual_override) {
      if (access.manual_override_status === 'LOCKED_CLOSED') {
        return {
          allowed: false,
          action: 'BLOCKED',
          attempt_number: null,
          remedial_grant_id: null,
          reason: 'EXAM_CLASS_LOCKED',
        };
      }
      // manual_override_status === 'FORCE_OPEN' -> Lolos evaluasi kelas
    } else {
      if (access.access_status === 'COMPLETED') {
        return {
          allowed: false,
          action: 'BLOCKED',
          attempt_number: null,
          remedial_grant_id: null,
          reason: 'EXAM_COMPLETED',
        };
      }

      if (access.access_status === 'ACCESS_CLOSED') {
        return {
          allowed: false,
          action: 'BLOCKED',
          attempt_number: null,
          remedial_grant_id: null,
          reason: 'EXAM_CLASS_ACCESS_CLOSED',
        };
      }

      if (access.access_status === 'NOT_OPEN') {
        const autoOpen = access.auto_open_at ? new Date(access.auto_open_at) : null;
        const autoClose = access.auto_close_at ? new Date(access.auto_close_at) : null;

        if (autoOpen && autoClose && now >= autoOpen && now < autoClose) {
          // Lolos jadwal otomatis
        } else {
          return {
            allowed: false,
            action: 'BLOCKED',
            attempt_number: null,
            remedial_grant_id: null,
            reason: 'EXAM_CLASS_NOT_OPEN',
          };
        }
      }

      if (access.access_status === 'OPEN') {
        const autoClose = access.auto_close_at ? new Date(access.auto_close_at) : null;
        if (autoClose && now >= autoClose) {
          return {
            allowed: false,
            action: 'BLOCKED',
            attempt_number: null,
            remedial_grant_id: null,
            reason: 'EXAM_CLASS_EXPIRED',
          };
        }
      }
    }

    // 3. Variabel 3: Sesi Operasional Global Sekolah (OperationalSession)
    const { rows: sessionRows } = await this.db.query(
      `SELECT lock_time, is_manually_closed FROM operational_sessions WHERE is_singleton = TRUE`,
    );

    let isOperationalClosed = false;
    if (sessionRows.length > 0) {
      const sess = sessionRows[0];
      if (sess.is_manually_closed) {
        isOperationalClosed = true;
      } else {
        const timeZone = 'Asia/Makassar';
        const formatter = new Intl.DateTimeFormat('en-GB', {
          timeZone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        });
        const currentTimeStr = formatter.format(now);
        const lockStr = sess.lock_time.length === 5 ? `${sess.lock_time}:00` : sess.lock_time;
        if (currentTimeStr >= lockStr) {
          isOperationalClosed = true;
        }
      }
    }

    // 4. Variabel 4: Riwayat Percobaan Siswa & Izin Remedial
    const { rows: attempts } = await this.db.query(
      `SELECT id, attempt_number, state, remedial_grant_id
       FROM exam_attempts
       WHERE student_id = $1 AND exam_id = $2
       ORDER BY attempt_number DESC`,
      [dto.student_id, dto.exam_id],
    );

    // Kasus 4A: Sedang berjalan (IN_PROGRESS) -> Diizinkan menyambung (RESUME)
    // Sesi pengerjaan yang sudah berjalan DILARANG diputus paksa oleh penutupan sesi operasional (D-28, D-43)
    const inProgressAttempt = attempts.find((a) => a.state === 'IN_PROGRESS');
    if (inProgressAttempt) {
      return {
        allowed: true,
        action: 'RESUME',
        attempt_number: inProgressAttempt.attempt_number,
        remedial_grant_id: inProgressAttempt.remedial_grant_id || null,
        reason: null,
      };
    }

    // Kasus 4B: Belum pernah mengikuti ujian (0 Attempt)
    if (attempts.length === 0) {
      if (isOperationalClosed) {
        return {
          allowed: false,
          action: 'BLOCKED',
          attempt_number: null,
          remedial_grant_id: null,
          reason: 'OPERATIONAL_SESSION_CLOSED',
        };
      }

      return {
        allowed: true,
        action: 'START_FIRST_ATTEMPT',
        attempt_number: 1,
        remedial_grant_id: null,
        reason: null,
      };
    }

    // Kasus 4C: Sudah ada percobaan sebelumnya (Attempt >= 1 selesai)
    // Wajib memiliki remedial grant aktif
    const { rows: grantRows } = await this.db.query(
      `SELECT id, allowed_attempt_number, status, valid_until, allows_outside_operational_hours
       FROM remedial_grants
       WHERE student_id = $1 AND exam_id = $2 AND status = 'ACTIVE' AND valid_until >= NOW()
       ORDER BY allowed_attempt_number DESC
       LIMIT 1`,
      [dto.student_id, dto.exam_id],
    );

    if (grantRows.length === 0) {
      return {
        allowed: false,
        action: 'BLOCKED',
        attempt_number: null,
        remedial_grant_id: null,
        reason: 'ATTEMPT_ALREADY_USED',
      };
    }

    const grant = grantRows[0];

    if (isOperationalClosed && !grant.allows_outside_operational_hours) {
      return {
        allowed: false,
        action: 'BLOCKED',
        attempt_number: null,
        remedial_grant_id: null,
        reason: 'OPERATIONAL_SESSION_CLOSED',
      };
    }

    return {
      allowed: true,
      action: 'START_REMEDIAL',
      attempt_number: grant.allowed_attempt_number,
      remedial_grant_id: grant.id,
      reason: null,
    };
  }
}
