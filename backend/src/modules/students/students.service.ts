import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../../database/database.service';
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

    const normalizedInput = dto.full_name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');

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
      const current = this.failedAttempts.get(trackerKey) ?? {
        count: 0,
        lockedUntil: 0,
        lastAttemptAt: Date.now(),
      };
      const newCount = current.count + 1;
      const now = Date.now();
      if (newCount >= 5) {
        this.failedAttempts.set(trackerKey, {
          count: 0,
          lockedUntil: now + 2 * 60 * 1000, // 2-minute cooldown
          lastAttemptAt: now,
        });
      } else {
        this.failedAttempts.set(trackerKey, {
          count: newCount,
          lockedUntil: 0,
          lastAttemptAt: now,
        });
      }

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

  /** Testing helper: resets failure tracking map */
  clearFailedAttempts(): void {
    this.failedAttempts.clear();
  }

  /** Testing helper: inspects failure tracking map */
  getFailedAttemptsMap(): Map<string, FailedAttemptRecord> {
    return this.failedAttempts;
  }
}
