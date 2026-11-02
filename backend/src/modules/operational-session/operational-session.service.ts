import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { UpdateOperationalSessionDto } from './dto/update-operational-session.dto';

@Injectable()
export class OperationalSessionService {
  constructor(private readonly db: DatabaseService) {}

  private async getSchoolTimezone(): Promise<string> {
    try {
      const { rows } = await this.db.query(
        `SELECT timezone FROM school_profile WHERE is_singleton = TRUE LIMIT 1`,
      );
      if (rows.length > 0 && rows[0].timezone) {
        return rows[0].timezone;
      }
    } catch {
      // fallback
    }
    return 'Asia/Makassar';
  }

  isTimeOpen(lockTime: string, timeZone: string): boolean {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const currentTimeStr = formatter.format(now);
    // Standarisasi perbandingan HH:mm:ss
    const normalizedLock = lockTime.length === 5 ? `${lockTime}:00` : lockTime;
    return currentTimeStr < normalizedLock;
  }

  async getSession() {
    const { rows } = await this.db.query(
      `SELECT id, lock_time, is_manually_closed, updated_by, updated_at
       FROM operational_sessions
       WHERE is_singleton = TRUE
       LIMIT 1`,
    );

    if (rows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Sesi operasional sekolah belum diinisialisasi.',
        error: 'Not Found',
      });
    }

    const session = rows[0];
    const timezone = await this.getSchoolTimezone();
    const isOpen = !session.is_manually_closed && this.isTimeOpen(session.lock_time, timezone);

    return {
      id: session.id,
      lock_time: session.lock_time,
      is_manually_closed: session.is_manually_closed,
      is_open: isOpen,
      server_time: new Date().toISOString(),
    };
  }

  async updateSession(dto: UpdateOperationalSessionDto, userId: string) {
    await this.getSession();

    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (dto.lock_time !== undefined) {
      const normTime = dto.lock_time.length === 5 ? `${dto.lock_time}:00` : dto.lock_time;
      fields.push(`lock_time = $${idx++}`);
      values.push(normTime);
    }

    if (dto.is_manually_closed !== undefined) {
      fields.push(`is_manually_closed = $${idx++}`);
      values.push(dto.is_manually_closed);
    }

    if (fields.length === 0) {
      return this.getSession();
    }

    fields.push(`updated_by = $${idx++}`);
    values.push(userId);
    fields.push(`updated_at = NOW()`);

    const query = `
      UPDATE operational_sessions
      SET ${fields.join(', ')}
      WHERE is_singleton = TRUE
      RETURNING id, lock_time, is_manually_closed, updated_by, updated_at
    `;

    await this.db.query(query, values);
    return this.getSession();
  }
}
