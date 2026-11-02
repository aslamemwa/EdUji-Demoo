import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CreateRemedialGrantDto } from './dto/create-remedial-grant.dto';

@Injectable()
export class RemedialGrantsService {
  constructor(private readonly db: DatabaseService) {}

  // ============================================================================
  // 1. QUERY IZIN REMEDIAL
  // ============================================================================
  async getGrants(query: {
    exam_id?: string;
    student_id?: string;
    status?: string;
  }) {
    const conditions: string[] = ['1=1'];
    const values: any[] = [];
    let idx = 1;

    if (query.exam_id) {
      conditions.push(`rg.exam_id = $${idx++}`);
      values.push(query.exam_id);
    }

    if (query.student_id) {
      conditions.push(`rg.student_id = $${idx++}`);
      values.push(query.student_id);
    }

    if (query.status) {
      conditions.push(`rg.status = $${idx++}`);
      values.push(query.status);
    }

    const sql = `
      SELECT rg.id, rg.student_id, rg.exam_id, rg.allowed_attempt_number,
             rg.granted_by, rg.status, rg.expiry_mode, rg.valid_until,
             rg.allows_outside_operational_hours, rg.granted_at,
             rg.revoked_at, rg.revoked_by, rg.note,
             s.full_name AS student_name, s.student_id AS student_nis,
             e.title AS exam_title,
             u.full_name AS granted_by_name
      FROM remedial_grants rg
      JOIN students s ON s.id = rg.student_id
      JOIN exams e ON e.id = rg.exam_id
      JOIN users u ON u.id = rg.granted_by
      WHERE ${conditions.join(' AND ')}
      ORDER BY rg.granted_at DESC
    `;

    const { rows } = await this.db.query(sql, values);
    return rows;
  }

  async getGrantById(id: string) {
    const { rows } = await this.db.query(
      `SELECT rg.id, rg.student_id, rg.exam_id, rg.allowed_attempt_number,
              rg.granted_by, rg.status, rg.expiry_mode, rg.valid_until,
              rg.allows_outside_operational_hours, rg.granted_at,
              rg.revoked_at, rg.revoked_by, rg.note,
              s.full_name AS student_name, s.student_id AS student_nis,
              e.title AS exam_title,
              u.full_name AS granted_by_name
       FROM remedial_grants rg
       JOIN students s ON s.id = rg.student_id
       JOIN exams e ON e.id = rg.exam_id
       JOIN users u ON u.id = rg.granted_by
       WHERE rg.id = $1`,
      [id],
    );

    if (rows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Izin remedial tidak ditemukan.',
        error: 'Not Found',
      });
    }

    return rows[0];
  }

  // ============================================================================
  // 2. PEMBUATAN IZIN REMEDIAL (D-11, D-12, D-42, D-50)
  // ============================================================================
  async createGrant(dto: CreateRemedialGrantDto, teacherId: string) {
    // 1. Validasi siswa
    const { rows: studentRows } = await this.db.query(
      `SELECT id, class_group_id, is_active FROM students WHERE id = $1`,
      [dto.student_id],
    );

    if (studentRows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Siswa tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const student = studentRows[0];
    if (!student.is_active) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'Siswa tidak aktif.',
        error: 'Bad Request',
      });
    }

    // 2. Validasi ujian
    const { rows: examRows } = await this.db.query(
      `SELECT id FROM exams WHERE id = $1`,
      [dto.exam_id],
    );

    if (examRows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Ujian tidak ditemukan.',
        error: 'Not Found',
      });
    }

    // 3. Validasi rombel kelas terdaftar di ujian
    const { rows: accessRows } = await this.db.query(
      `SELECT id FROM exam_class_accesses WHERE exam_id = $1 AND class_group_id = $2`,
      [dto.exam_id, student.class_group_id],
    );

    if (accessRows.length === 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'Rombel kelas siswa tidak terdaftar dalam akses ujian ini.',
        error: 'Bad Request',
      });
    }

    // 4. Validasi riwayat attempt (Wajib sudah pernah attempt 1)
    const { rows: attempts } = await this.db.query(
      `SELECT COUNT(*)::int AS count, COALESCE(MAX(attempt_number), 0)::int AS max_attempt
       FROM exam_attempts
       WHERE student_id = $1 AND exam_id = $2`,
      [dto.student_id, dto.exam_id],
    );

    const { rows: existingGrants } = await this.db.query(
      `SELECT COALESCE(MAX(allowed_attempt_number), 0)::int AS max_grant_attempt
       FROM remedial_grants
       WHERE student_id = $1 AND exam_id = $2`,
      [dto.student_id, dto.exam_id],
    );

    const attemptCount = attempts[0].count;
    if (attemptCount === 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'Siswa belum pernah mengikuti ujian reguler (Attempt 1). Remedial hanya berlaku untuk attempt ke-2 ke atas.',
        error: 'Bad Request',
      });
    }

    const maxAttemptNumber = Math.max(
      attempts[0].max_attempt,
      existingGrants[0].max_grant_attempt,
    );
    const allowedAttemptNumber = Math.max(maxAttemptNumber + 1, 2);

    // 5. Validasi tidak ada izin remedial aktif
    const { rows: activeGrant } = await this.db.query(
      `SELECT id FROM remedial_grants
       WHERE student_id = $1 AND exam_id = $2 AND status = 'ACTIVE' AND valid_until >= NOW()`,
      [dto.student_id, dto.exam_id],
    );

    if (activeGrant.length > 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'Siswa masih memiliki izin remedial aktif yang belum digunakan.',
        error: 'Bad Request',
      });
    }

    // 6. Hitung valid_until
    let validUntil: Date;
    if (dto.expiry_mode === 'END_OF_SCHOOL_DAY') {
      const { rows: sessRows } = await this.db.query(
        `SELECT lock_time FROM operational_sessions WHERE is_singleton = TRUE`,
      );
      const lockTime = sessRows.length > 0 ? sessRows[0].lock_time : '16:00:00';
      const normLock = lockTime.length === 5 ? `${lockTime}:00` : lockTime;

      // Bentuk tanggal hari ini di zona waktu Asia/Makassar (+08:00)
      const now = new Date();
      const year = now.toLocaleString('en-US', { timeZone: 'Asia/Makassar', year: 'numeric' });
      const month = now.toLocaleString('en-US', { timeZone: 'Asia/Makassar', month: '2-digit' });
      const day = now.toLocaleString('en-US', { timeZone: 'Asia/Makassar', day: '2-digit' });
      validUntil = new Date(`${year}-${month}-${day}T${normLock}+08:00`);
    } else {
      if (!dto.valid_until) {
        throw new BadRequestException({
          statusCode: 400,
          message: 'Waktu valid_until wajib diisi untuk mode CUSTOM_DATETIME.',
          error: 'Bad Request',
        });
      }
      validUntil = new Date(dto.valid_until);
      if (isNaN(validUntil.getTime()) || validUntil <= new Date()) {
        throw new BadRequestException({
          statusCode: 400,
          message: 'Waktu valid_until harus bernilai di masa depan.',
          error: 'Bad Request',
        });
      }
    }

    const outsideHours = dto.allows_outside_operational_hours !== undefined
      ? dto.allows_outside_operational_hours
      : false;

    const { rows } = await this.db.query(
      `INSERT INTO remedial_grants (
         student_id, exam_id, allowed_attempt_number, granted_by,
         status, expiry_mode, valid_until,
         allows_outside_operational_hours, note
       )
       VALUES ($1, $2, $3, $4, 'ACTIVE', $5, $6, $7, $8)
       RETURNING id, student_id, exam_id, allowed_attempt_number,
                 granted_by, status, expiry_mode, valid_until,
                 allows_outside_operational_hours, granted_at, note`,
      [
        dto.student_id,
        dto.exam_id,
        allowedAttemptNumber,
        teacherId,
        dto.expiry_mode,
        validUntil,
        outsideHours,
        dto.note ? dto.note.trim() : null,
      ],
    );

    return rows[0];
  }

  // ============================================================================
  // 3. PENCABUTAN IZIN REMEDIAL (REVOKE)
  // ============================================================================
  async revokeGrant(id: string, teacherId: string, note?: string) {
    const existing = await this.getGrantById(id);

    if (existing.status === 'USED' || existing.status === 'EXPIRED' || existing.status === 'REVOKED') {
      throw new BadRequestException({
        statusCode: 400,
        message: 'Tidak dapat mencabut izin remedial yang sudah digunakan, dibatalkan, atau kedaluwarsa.',
        error: 'Bad Request',
      });
    }

    const { rows } = await this.db.query(
      `UPDATE remedial_grants
       SET status = 'REVOKED',
           revoked_at = NOW(),
           revoked_by = $1,
           note = COALESCE($2, note)
       WHERE id = $3
       RETURNING id, student_id, exam_id, status, revoked_at, revoked_by, note`,
      [teacherId, note ? note.trim() : null, id],
    );

    return rows[0];
  }
}
