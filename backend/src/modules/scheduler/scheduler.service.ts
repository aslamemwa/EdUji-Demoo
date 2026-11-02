import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DatabaseService } from '../../database/database.service';

export interface SchedulerEvaluationResult {
  opened_accesses: number;
  closed_accesses: number;
  purged_idempotency_keys: number;
  expired_remedial_grants: number;
  executed_at: string;
}

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(private readonly db: DatabaseService) {}

  /**
   * Background Cron Worker:
   * Berjalan setiap 30 detik untuk mengevaluasi jendela akses, retensi TTL, dan masa berlaku remedial.
   */
  @Cron(CronExpression.EVERY_30_SECONDS)
  async handleCron() {
    try {
      const result = await this.runAllEvaluations();
      if (
        result.opened_accesses > 0 ||
        result.closed_accesses > 0 ||
        result.purged_idempotency_keys > 0 ||
        result.expired_remedial_grants > 0
      ) {
        this.logger.log(
          `Scheduler cycle complete: opened=${result.opened_accesses}, closed=${result.closed_accesses}, purged_keys=${result.purged_idempotency_keys}, expired_grants=${result.expired_remedial_grants}`,
        );
      }
    } catch (err: any) {
      this.logger.error(`Error executing scheduler evaluation: ${err.message}`, err.stack);
    }
  }

  /**
   * Menjalankan seluruh evaluasi siklus terjadwal:
   * 1. Evaluasi Jendela Akses Ujian Otomatis (D-39, D-59)
   * 2. Pembersihan Retensi Kunci Idempoten (OQ-33)
   * 3. Kedaluwarsa Izin Remedial (D-42)
   */
  async runAllEvaluations(): Promise<SchedulerEvaluationResult> {
    const accessResult = await this.evaluateExamAccesses();
    const purgedKeys = await this.purgeExpiredIdempotencyKeys();
    const expiredGrants = await this.expireRemedialGrants();

    return {
      opened_accesses: accessResult.opened,
      closed_accesses: accessResult.closed,
      purged_idempotency_keys: purgedKeys,
      expired_remedial_grants: expiredGrants,
      executed_at: new Date().toISOString(),
    };
  }

  /**
   * 1. Evaluasi Jendela Akses Ujian Otomatis (D-39, D-59):
   * - Membuka ujian berstatus NOT_OPEN yang sudah memasuki auto_open_at <= NOW().
   * - Menutup ujian berstatus OPEN yang sudah melewati auto_close_at <= NOW().
   * - PROTEKSI D-59: Wajib memeriksa `is_manual_override = FALSE`. Baris yang memiliki
   *   override manual oleh Admin TIDAK BOLEH diubah secara otomatis oleh scheduler!
   */
  async evaluateExamAccesses(): Promise<{ opened: number; closed: number }> {
    // 1. Auto-open: buka rombel ujian yang sudah mencapai waktu buka
    const openSql = `
      UPDATE exam_class_accesses
      SET access_status = 'OPEN',
          opened_at = NOW(),
          updated_at = NOW()
      WHERE access_status = 'NOT_OPEN'
        AND auto_open_at IS NOT NULL
        AND auto_open_at <= NOW()
        AND (auto_close_at IS NULL OR auto_close_at > NOW())
        AND is_manual_override = FALSE
      RETURNING id
    `;
    const openResult = await this.db.query(openSql);

    // 2. Auto-close: tutup rombel ujian yang sudah melewati batas waktu tutup
    // Catatan: Nilai status tutup di schema DDL adalah 'ACCESS_CLOSED'
    const closeSql = `
      UPDATE exam_class_accesses
      SET access_status = 'ACCESS_CLOSED',
          closed_at = NOW(),
          updated_at = NOW()
      WHERE access_status = 'OPEN'
        AND auto_close_at IS NOT NULL
        AND auto_close_at <= NOW()
        AND is_manual_override = FALSE
        AND access_status != 'COMPLETED'
      RETURNING id
    `;
    const closeResult = await this.db.query(closeSql);

    return {
      opened: openResult.rows.length,
      closed: closeResult.rows.length,
    };
  }

  /**
   * 2. Pembersihan Retensi Kunci Idempoten (OQ-33):
   * Menghapus seluruh baris kunci idempoten yang telah melewati masa retensi (expires_at < NOW()).
   */
  async purgeExpiredIdempotencyKeys(): Promise<number> {
    const sql = `
      DELETE FROM idempotency_keys
      WHERE expires_at < NOW()
      RETURNING key
    `;
    const result = await this.db.query(sql);
    return result.rows.length;
  }

  /**
   * 3. Evaluasi Masa Berlaku Remedial Grant (D-42):
   * Mengubah status izin remedial dari ACTIVE menjadi EXPIRED jika valid_until < NOW().
   */
  async expireRemedialGrants(): Promise<number> {
    const sql = `
      UPDATE remedial_grants
      SET status = 'EXPIRED'
      WHERE status = 'ACTIVE'
        AND valid_until IS NOT NULL
        AND valid_until < NOW()
      RETURNING id
    `;
    const result = await this.db.query(sql);
    return result.rows.length;
  }
}
