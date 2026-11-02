import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';
import { QueryAuditLogDto } from './dto/query-audit-log.dto';

export interface AuditLogItem {
  id: string;
  actor_user_id: string | null;
  actor_name: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  reason: string | null;
  payload_before: Record<string, any> | null;
  payload_after: Record<string, any> | null;
  ip_address: string | null;
  created_at: Date;
}

export interface QueryAuditLogResult {
  data: AuditLogItem[];
  meta: {
    total: number;
    limit: number;
    offset: number;
  };
}

/**
 * AuditLogsService:
 * Bersifat murni append-only sesuai prinsip D-20.
 * HANYA menyediakan operasi pencatatan (INSERT) dan pembacaan riwayat (SELECT).
 * TIDAK MENYEDIAKAN metode pembaruan (update) atau penghapusan (delete).
 */
@Injectable()
export class AuditLogsService {
  constructor(private readonly db: DatabaseService) {}

  /**
   * Mencatat mutasi audit baru ke tabel append-only audit_logs.
   */
  async log(dto: CreateAuditLogDto, actorUserId?: string): Promise<AuditLogItem> {
    const payloadBefore = dto.payload_before
      ? JSON.stringify(dto.payload_before)
      : null;
    const payloadAfter = dto.payload_after
      ? JSON.stringify(dto.payload_after)
      : null;

    const sql = `
      INSERT INTO audit_logs (
        actor_user_id, action, entity_type, entity_id,
        reason, payload_before, payload_after, ip_address
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, actor_user_id, action, entity_type, entity_id,
                reason, payload_before, payload_after, ip_address, created_at
    `;

    const values = [
      actorUserId || null,
      dto.action,
      dto.entity_type,
      dto.entity_id || null,
      dto.reason || null,
      payloadBefore,
      payloadAfter,
      dto.ip_address || null,
    ];

    const { rows } = await this.db.query(sql, values);
    const row = rows[0];

    return {
      ...row,
      actor_name: null,
    };
  }

  /**
   * Mengambil riwayat audit log dengan filter dan pagination.
   * Khusus dibaca oleh akun Administrator (D-20).
   */
  async queryAuditLogs(query: QueryAuditLogDto): Promise<QueryAuditLogResult> {
    const conditions: string[] = ['1=1'];
    const values: any[] = [];
    let idx = 1;

    if (query.actor_user_id) {
      conditions.push(`al.actor_user_id = $${idx++}`);
      values.push(query.actor_user_id);
    }

    if (query.action) {
      conditions.push(`al.action = $${idx++}`);
      values.push(query.action);
    }

    if (query.entity_type) {
      conditions.push(`al.entity_type = $${idx++}`);
      values.push(query.entity_type);
    }

    if (query.entity_id) {
      conditions.push(`al.entity_id = $${idx++}`);
      values.push(query.entity_id);
    }

    const whereClause = conditions.join(' AND ');

    // Hitung total data sesuai filter
    const countSql = `
      SELECT COUNT(*)::int AS total
      FROM audit_logs al
      WHERE ${whereClause}
    `;
    const countResult = await this.db.query(countSql, values);
    const total = countResult.rows[0]?.total || 0;

    const limit = query.limit !== undefined ? Number(query.limit) : 50;
    const offset = query.offset !== undefined ? Number(query.offset) : 0;

    const queryValues = [...values, limit, offset];
    const dataSql = `
      SELECT al.id, al.actor_user_id, al.action, al.entity_type, al.entity_id,
             al.reason, al.payload_before, al.payload_after, al.ip_address, al.created_at,
             u.full_name AS actor_name
      FROM audit_logs al
      LEFT JOIN users u ON u.id = al.actor_user_id
      WHERE ${whereClause}
      ORDER BY al.created_at DESC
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
