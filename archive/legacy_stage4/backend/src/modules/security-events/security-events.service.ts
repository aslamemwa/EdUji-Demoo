import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CreateSecurityEventDto } from './dto/create-security-event.dto';
import { QuerySecurityEventDto } from './dto/query-security-event.dto';

export interface SecurityEventItem {
  id: string;
  exam_attempt_id: string | null;
  student_id: string | null;
  student_nis?: string | null;
  student_name?: string | null;
  event_type: string;
  detail: string | null;
  client_reported_at: Date | null;
  occurred_at: Date;
}

export interface QuerySecurityEventResult {
  data: SecurityEventItem[];
  meta: {
    total: number;
    limit: number;
    offset: number;
  };
}

@Injectable()
export class SecurityEventsService {
  constructor(private readonly db: DatabaseService) {}

  /**
   * Mencatat insiden keamanan / anomali pengerjaan siswa.
   * Digunakan sebagai instrumen transparansi pengawasan (D-21, D-22).
   */
  async recordEvent(
    dto: CreateSecurityEventDto,
    reportedStudentId?: string,
  ): Promise<SecurityEventItem> {
    const studentId = reportedStudentId || dto.student_id || null;
    const clientReportedAt = dto.client_reported_at
      ? new Date(dto.client_reported_at)
      : null;

    const sql = `
      INSERT INTO security_events (
        exam_attempt_id, student_id, event_type, detail, client_reported_at
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, exam_attempt_id, student_id, event_type, detail, client_reported_at, occurred_at
    `;

    const values = [
      dto.exam_attempt_id || null,
      studentId,
      dto.event_type,
      dto.detail || null,
      clientReportedAt,
    ];

    const { rows } = await this.db.query(sql, values);
    return rows[0];
  }

  /**
   * Mengambil riwayat insiden keamanan untuk monitoring guru / admin.
   */
  async queryEvents(query: QuerySecurityEventDto): Promise<QuerySecurityEventResult> {
    const conditions: string[] = ['1=1'];
    const values: any[] = [];
    let idx = 1;

    if (query.exam_attempt_id) {
      conditions.push(`se.exam_attempt_id = $${idx++}`);
      values.push(query.exam_attempt_id);
    }

    if (query.student_id) {
      conditions.push(`se.student_id = $${idx++}`);
      values.push(query.student_id);
    }

    if (query.event_type) {
      conditions.push(`se.event_type = $${idx++}`);
      values.push(query.event_type);
    }

    const whereClause = conditions.join(' AND ');

    const countSql = `
      SELECT COUNT(*)::int AS total
      FROM security_events se
      WHERE ${whereClause}
    `;
    const countResult = await this.db.query(countSql, values);
    const total = countResult.rows[0]?.total || 0;

    const limit = query.limit !== undefined ? Number(query.limit) : 50;
    const offset = query.offset !== undefined ? Number(query.offset) : 0;

    const queryValues = [...values, limit, offset];
    const dataSql = `
      SELECT se.id, se.exam_attempt_id, se.student_id, se.event_type, se.detail,
             se.client_reported_at, se.occurred_at,
             s.student_id AS student_nis, s.full_name AS student_name
      FROM security_events se
      LEFT JOIN students s ON s.id = se.student_id
      WHERE ${whereClause}
      ORDER BY se.occurred_at DESC
      LIMIT $${idx++} OFFSET $${idx++}
    `;

    const { rows } = await this.db.query(dataSql, queryValues);

    return {
      data: rows,
      meta: {
        total,
        limit,
        offset,
      },
    };
  }
}
