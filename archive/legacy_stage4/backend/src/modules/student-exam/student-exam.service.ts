import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import { DatabaseService } from '../../database/database.service';
import { ExamAccessService } from '../exam-access/exam-access.service';
import { StudentJwtPayload } from '../students/guards/student-auth.guard';
import { AutosaveAnswersDto } from './dto/autosave-answers.dto';
import { ResumeAttemptDto } from './dto/resume-attempt.dto';
import { StartAttemptDto } from './dto/start-attempt.dto';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { AttemptJwtPayload } from './guards/attempt-auth.guard';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class StudentExamService {
  private readonly jwtSecret: string;

  constructor(
    private readonly db: DatabaseService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly examAccessService: ExamAccessService,
  ) {
    this.jwtSecret = this.configService.getOrThrow<string>('JWT_SECRET');
  }

  // ============================================================================
  // 1. MULAI PENGERJAAN UJIAN (START ATTEMPT)
  // ============================================================================
  async startAttempt(
    examId: string,
    dto: StartAttemptDto,
    student: StudentJwtPayload,
  ) {
    // 1. Evaluasi Akses 4-Variabel (D-46)
    const evalResult = await this.examAccessService.evaluateAccess({
      student_id: student.sub,
      exam_id: examId,
    });

    if (!evalResult.allowed) {
      throw new ForbiddenException({
        statusCode: 403,
        message: evalResult.reason || 'EXAM_ACCESS_DENIED',
        error: 'Forbidden',
      });
    }

    if (evalResult.action === 'RESUME') {
      throw new BadRequestException({
        statusCode: 400,
        message: 'EXAM_IN_PROGRESS_RESUME_REQUIRED',
        error: 'Bad Request',
        reason: 'Attempt sedang berjalan. Silakan gunakan endpoint resume.',
      });
    }

    if (
      evalResult.action !== 'START_FIRST_ATTEMPT' &&
      evalResult.action !== 'START_REMEDIAL'
    ) {
      throw new ForbiddenException({
        statusCode: 403,
        message: evalResult.reason || 'EXAM_ACCESS_DENIED',
        error: 'Forbidden',
      });
    }

    // 2. Cek apakah ada attempt IN_PROGRESS yang sudah ada
    const { rows: existingProgress } = await this.db.query(
      `SELECT id FROM exam_attempts WHERE student_id = $1 AND exam_id = $2 AND state = 'IN_PROGRESS'`,
      [student.sub, examId],
    );

    if (existingProgress.length > 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'EXAM_IN_PROGRESS_RESUME_REQUIRED',
        error: 'Bad Request',
        reason: 'Attempt sedang berjalan. Silakan gunakan endpoint resume.',
      });
    }

    // 3. Tentukan Attempt Number & Remedial Grant
    const attemptNumber =
      evalResult.action === 'START_REMEDIAL'
        ? evalResult.attempt_number || 2
        : 1;
    const remedialGrantId =
      evalResult.action === 'START_REMEDIAL'
        ? evalResult.remedial_grant_id
        : null;

    // 4. Masukkan baris baru exam_attempts
    const { rows: createdRows } = await this.db.query(
      `INSERT INTO exam_attempts (
         exam_id, student_id, class_group_id, remedial_grant_id,
         active_device_session_id, attempt_number, state, arrival_status
       ) VALUES (
         $1, $2, $3, $4, $5, $6, 'IN_PROGRESS', 'ON_TIME'
       ) RETURNING id, started_at`,
      [
        examId,
        student.sub,
        student.class_group_id,
        remedialGrantId,
        dto.device_session_id,
        attemptNumber,
      ],
    );

    const attempt = createdRows[0];

    // 5. Terbitkan Attempt Token (JWT attempt scoped)
    const attemptPayload: AttemptJwtPayload = {
      sub: attempt.id,
      attempt_id: attempt.id,
      student_id: student.sub,
      exam_id: examId,
      device_session_id: dto.device_session_id,
      role: 'STUDENT',
      type: 'attempt',
    };

    const attemptToken = this.jwtService.sign(attemptPayload, {
      secret: this.jwtSecret,
      expiresIn: '8h',
    });

    // 6. Ambil butir soal tersanitasi & manifes media prefetch
    const { questions, media_assets } = await this.getSanitizedExamQuestions(
      examId,
      attempt.id,
    );

    const responseData = {
      attempt_id: attempt.id,
      attempt_token: attemptToken,
      device_session_id: dto.device_session_id,
      attempt_number: attemptNumber,
      media_assets,
      questions,
    };

    return {
      success: true,
      data: responseData,
      ...responseData,
    };
  }

  // ============================================================================
  // 2. SAMBUNG PENGERJAAN UJIAN (RESUME ATTEMPT - F-01 MULTI-DEVICE)
  // ============================================================================
  async resumeAttempt(
    attemptId: string,
    dto: ResumeAttemptDto,
    student: StudentJwtPayload,
  ) {
    const { rows: attempts } = await this.db.query(
      `SELECT id, exam_id, student_id, class_group_id, attempt_number, state, active_device_session_id
       FROM exam_attempts WHERE id = $1`,
      [attemptId],
    );

    if (attempts.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'ATTEMPT_NOT_FOUND',
        error: 'Not Found',
      });
    }

    const attempt = attempts[0];

    if (attempt.student_id !== student.sub) {
      throw new ForbiddenException({
        statusCode: 403,
        message: 'ATTEMPT_FORBIDDEN',
        error: 'Forbidden',
      });
    }

    if (attempt.state !== 'IN_PROGRESS') {
      throw new BadRequestException({
        statusCode: 400,
        message: 'ATTEMPT_ALREADY_SUBMITTED',
        error: 'Bad Request',
      });
    }

    // F-01: Device Transition — Alihkan active_device_session_id ke ID perangkat baru
    await this.db.query(
      `UPDATE exam_attempts SET active_device_session_id = $1 WHERE id = $2`,
      [dto.device_session_id, attemptId],
    );

    // Terbitkan attempt_token baru yang terikat ke ID perangkat baru
    const attemptPayload: AttemptJwtPayload = {
      sub: attempt.id,
      attempt_id: attempt.id,
      student_id: student.sub,
      exam_id: attempt.exam_id,
      device_session_id: dto.device_session_id,
      role: 'STUDENT',
      type: 'attempt',
    };

    const attemptToken = this.jwtService.sign(attemptPayload, {
      secret: this.jwtSecret,
      expiresIn: '8h',
    });

    const { questions, media_assets } = await this.getSanitizedExamQuestions(
      attempt.exam_id,
      attempt.id,
    );

    const responseData = {
      attempt_id: attempt.id,
      attempt_token: attemptToken,
      device_session_id: dto.device_session_id,
      attempt_number: attempt.attempt_number,
      media_assets,
      questions,
    };

    return {
      success: true,
      data: responseData,
      ...responseData,
    };
  }

  // ============================================================================
  // 3. AUTOSAVE JAWABAN PARSIAL (F-01, F-03, D-13 IDEMPOTENT)
  // ============================================================================
  async autosaveAnswers(
    attemptId: string,
    dto: AutosaveAnswersDto,
    idempotencyKey: string,
  ) {
    if (!idempotencyKey || !UUID_REGEX.test(idempotencyKey)) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'HEADER_IDEMPOTENCY_KEY_REQUIRED',
        error:
          'Header Idempotency-Key wajib disertakan dan harus berupa format UUID yang valid.',
      });
    }

    const requestHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(dto || {}))
      .digest('hex');

    // 1. Cek tabel idempotency_keys
    const { rows: keyRows } = await this.db.query(
      `SELECT request_hash, status, response_code, response_body
       FROM idempotency_keys
       WHERE attempt_id = $1 AND scope = 'AUTOSAVE_ANSWERS' AND key = $2`,
      [attemptId, idempotencyKey],
    );

    if (keyRows.length > 0) {
      const existing = keyRows[0];
      if (existing.request_hash !== requestHash) {
        throw new UnprocessableEntityException({
          statusCode: 422,
          message: 'IDEMPOTENCY_KEY_PAYLOAD_MISMATCH',
          error: 'Unprocessable Entity',
        });
      }
      if (existing.status === 'COMPLETED' && existing.response_body) {
        return existing.response_body;
      }
    }

    // 2. Transaksi Atomik
    const pool = this.db.getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Lock attempt row
      const { rows: attemptRows } = await client.query(
        `SELECT id, exam_id, student_id, state, active_device_session_id
         FROM exam_attempts WHERE id = $1 FOR UPDATE`,
        [attemptId],
      );

      if (attemptRows.length === 0) {
        throw new NotFoundException({
          statusCode: 404,
          message: 'ATTEMPT_NOT_FOUND',
          error: 'Not Found',
        });
      }

      const attempt = attemptRows[0];

      if (attempt.state !== 'IN_PROGRESS') {
        throw new BadRequestException({
          statusCode: 400,
          message: 'ATTEMPT_ALREADY_SUBMITTED',
          error: 'Bad Request',
        });
      }

      // F-01: Validasi Sesi Perangkat — Tolak mutasi dari perangkat usang (STALE_DEVICE_MUTATION)
      if (dto.device_session_id !== attempt.active_device_session_id) {
        throw new ConflictException({
          statusCode: 409,
          message: 'STALE_DEVICE_MUTATION',
          error: 'Conflict',
        });
      }

      let savedCount = 0;
      let conflictCount = 0;
      const results: Array<{
        question_id: string;
        status: string;
        server_revision: number;
      }> = [];
      const updatedRevisions: Array<{
        question_id: string;
        server_revision: number;
        new_revision?: number;
      }> = [];

      for (const item of dto.answers || []) {
        const { rows: ansRows } = await client.query(
          `SELECT id, revision_number FROM answers WHERE exam_attempt_id = $1 AND question_id = $2`,
          [attemptId, item.question_id],
        );

        if (ansRows.length > 0) {
          const currentRev = ansRows[0].revision_number;
          if (item.base_revision === currentRev) {
            const nextRev = currentRev + 1;
            await client.query(
              `UPDATE answers
               SET answer_value = $1, revision_number = $2, device_session_id = $3,
                   client_recorded_at = $4, received_at = NOW()
               WHERE id = $5`,
              [
                item.answer_value ?? null,
                nextRev,
                dto.device_session_id,
                item.client_recorded_at || null,
                ansRows[0].id,
              ],
            );
            updatedRevisions.push({
              question_id: item.question_id,
              server_revision: nextRev,
              new_revision: nextRev,
            });
            results.push({
              question_id: item.question_id,
              status: 'SAVED',
              server_revision: nextRev,
            });
            savedCount++;
          } else {
            // base_revision !== currentRev: revisi server sudah lebih baru, jangan timpa
            updatedRevisions.push({
              question_id: item.question_id,
              server_revision: currentRev,
              new_revision: currentRev,
            });
            results.push({
              question_id: item.question_id,
              status: 'CONFLICT',
              server_revision: currentRev,
            });
            conflictCount++;
          }
        } else {
          // Jawaban baru
          await client.query(
            `INSERT INTO answers (
               exam_attempt_id, exam_id, question_id, answer_value, revision_number,
               device_session_id, arrival_status, review_state, client_recorded_at, received_at
             ) VALUES ($1, $2, $3, $4, 1, $5, 'ON_TIME', 'NEEDS_REVIEW', $6, NOW())`,
            [
              attemptId,
              attempt.exam_id,
              item.question_id,
              item.answer_value ?? null,
              dto.device_session_id,
              item.client_recorded_at || null,
            ],
          );
          updatedRevisions.push({
            question_id: item.question_id,
            server_revision: 1,
            new_revision: 1,
          });
          results.push({
            question_id: item.question_id,
            status: 'SAVED',
            server_revision: 1,
          });
          savedCount++;
        }
      }

      const responseData = {
        attempt_id: attemptId,
        saved_count: savedCount,
        conflict_count: conflictCount,
        results,
        // Properti kompatibilitas mundur
        synced_count: savedCount,
        updated_revisions: updatedRevisions,
      };

      const fullResponse = {
        success: true,
        message: 'Autosave berhasil diproses.',
        data: responseData,
        ...responseData,
      };

      // Simpan status idempotensi COMPLETED
      await client.query(
        `INSERT INTO idempotency_keys (
           attempt_id, scope, key, request_hash, status, response_code, response_body, expires_at
         ) VALUES ($1, 'AUTOSAVE_ANSWERS', $2, $3, 'COMPLETED', 200, $4, NOW() + INTERVAL '24 hours')
         ON CONFLICT (attempt_id, scope, key)
         DO UPDATE SET status = 'COMPLETED', response_code = 200, response_body = $4`,
        [attemptId, idempotencyKey, requestHash, JSON.stringify(fullResponse)],
      );

      await client.query('COMMIT');
      return fullResponse;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ============================================================================
  // 4. PENGUMPULAN AKHIR UJIAN (SUBMIT ATTEMPT, LATE D-33/D-63, AUTO-SCORING D-54/D-64)
  // ============================================================================
  async submitAttempt(
    attemptId: string,
    dto: SubmitAttemptDto,
    idempotencyKey: string,
  ) {
    if (!idempotencyKey || !UUID_REGEX.test(idempotencyKey)) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'HEADER_IDEMPOTENCY_KEY_REQUIRED',
        error:
          'Header Idempotency-Key wajib disertakan dan harus berupa format UUID yang valid.',
      });
    }

    const requestHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(dto || {}))
      .digest('hex');

    // 1. Cek idempotensi
    const { rows: keyRows } = await this.db.query(
      `SELECT request_hash, status, response_code, response_body
       FROM idempotency_keys
       WHERE attempt_id = $1 AND scope = 'SUBMIT_ATTEMPT' AND key = $2`,
      [attemptId, idempotencyKey],
    );

    if (keyRows.length > 0) {
      const existing = keyRows[0];
      if (existing.request_hash !== requestHash) {
        throw new UnprocessableEntityException({
          statusCode: 422,
          message: 'IDEMPOTENCY_KEY_PAYLOAD_MISMATCH',
          error: 'Unprocessable Entity',
        });
      }
      if (existing.status === 'COMPLETED' && existing.response_body) {
        return existing.response_body;
      }
    }

    // 2. Transaksi Atomik
    const pool = this.db.getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const { rows: attemptRows } = await client.query(
        `SELECT ea.id, ea.exam_id, ea.student_id, ea.class_group_id, ea.state,
                ea.active_device_session_id, ea.attempt_number, ea.remedial_grant_id,
                ea.provisional_score, ea.arrival_status, ea.received_at
         FROM exam_attempts ea
         WHERE ea.id = $1
         FOR UPDATE`,
        [attemptId],
      );

      if (attemptRows.length === 0) {
        throw new NotFoundException({
          statusCode: 404,
          message: 'ATTEMPT_NOT_FOUND',
          error: 'Not Found',
        });
      }

      const attempt = attemptRows[0];

      // Jika attempt sudah pernah disubmit sebelumnya (idempoten aman)
      if (attempt.state === 'SUBMITTED') {
        await client.query('COMMIT');
        const cached = {
          attempt_id: attempt.id,
          state: 'SUBMITTED',
          arrival_status: attempt.arrival_status,
          received_at: attempt.received_at,
          provisional_score: Number(attempt.provisional_score) || 0,
          unreviewed_essay_count: 0,
          message: 'Ujian sudah pernah dikumpulkan sebelumnya.',
        };
        return {
          success: true,
          data: cached,
          ...cached,
        };
      }

      // Jika ada jawaban terakhir di payload submit, terapkan terlebih dahulu
      if (dto && dto.answers && Array.isArray(dto.answers)) {
        for (const item of dto.answers) {
          const { rows: ansRows } = await client.query(
            `SELECT id, revision_number FROM answers WHERE exam_attempt_id = $1 AND question_id = $2`,
            [attemptId, item.question_id],
          );
          if (ansRows.length > 0) {
            await client.query(
              `UPDATE answers
               SET answer_value = $1, revision_number = revision_number + 1,
                   device_session_id = COALESCE($2, device_session_id),
                   client_recorded_at = COALESCE($3, client_recorded_at),
                   received_at = NOW()
               WHERE id = $4`,
              [
                item.answer_value ?? null,
                dto.device_session_id || null,
                item.client_recorded_at || null,
                ansRows[0].id,
              ],
            );
          } else {
            await client.query(
              `INSERT INTO answers (
                 exam_attempt_id, exam_id, question_id, answer_value, revision_number,
                 device_session_id, arrival_status, review_state, client_recorded_at, received_at
               ) VALUES ($1, $2, $3, $4, 1, $5, 'ON_TIME', 'NEEDS_REVIEW', $6, NOW())`,
              [
                attemptId,
                attempt.exam_id,
                item.question_id,
                item.answer_value ?? null,
                dto.device_session_id || null,
                item.client_recorded_at || null,
              ],
            );
          }
        }
      }

      // 3. Evaluasi Keterlambatan LATE (D-33, D-63)
      // Periksa status exam_class_accesses
      const { rows: accessRows } = await client.query(
        `SELECT access_status, auto_close_at, is_manual_override, manual_override_status
         FROM exam_class_accesses
         WHERE exam_id = $1 AND class_group_id = $2`,
        [attempt.exam_id, attempt.class_group_id],
      );

      let isClassClosed = false;
      const now = new Date();
      if (accessRows.length > 0) {
        const acc = accessRows[0];
        if (acc.is_manual_override) {
          if (acc.manual_override_status === 'LOCKED_CLOSED') {
            isClassClosed = true;
          }
        } else {
          if (
            acc.access_status === 'ACCESS_CLOSED' ||
            acc.access_status === 'COMPLETED' ||
            acc.access_status === 'NOT_OPEN'
          ) {
            isClassClosed = true;
          } else if (acc.auto_close_at && now >= new Date(acc.auto_close_at)) {
            isClassClosed = true;
          }
        }
      }

      // Periksa sesi operasional sekolah (OperationalSession)
      const { rows: sessionRows } = await client.query(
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
          const lockStr =
            sess.lock_time.length === 5
              ? `${sess.lock_time}:00`
              : sess.lock_time;
          if (currentTimeStr >= lockStr) {
            isOperationalClosed = true;
          }
        }
      }

      const arrivalStatus: 'ON_TIME' | 'LATE' =
        isClassClosed || isOperationalClosed ? 'LATE' : 'ON_TIME';
      const hasLateAnswers = arrivalStatus === 'LATE';

      if (arrivalStatus === 'LATE') {
        await client.query(
          `UPDATE answers SET arrival_status = 'LATE' WHERE exam_attempt_id = $1`,
          [attemptId],
        );
      }

      // 4. Auto-Scoring Butir Objektif & Nilai Sementara (D-47, D-54, D-64)
      const { rows: examQRows } = await client.query(
        `SELECT eq.question_id, eq.weight_override, eq.question_snapshot,
                q.question_type, q.content, q.weight, q.answer_key, q.alt_keys
         FROM exam_questions eq
         JOIN questions q ON q.id = eq.question_id
         WHERE eq.exam_id = $1`,
        [attempt.exam_id],
      );

      const { rows: studentAnswers } = await client.query(
        `SELECT id, question_id, answer_value FROM answers WHERE exam_attempt_id = $1`,
        [attemptId],
      );

      const answerMap = new Map<
        string,
        { id: string; answer_value: string | null }
      >();
      for (const ans of studentAnswers) {
        answerMap.set(ans.question_id, {
          id: ans.id,
          answer_value: ans.answer_value,
        });
      }

      let provisionalScore = 0;
      let unreviewedEssayCount = 0;

      for (const eq of examQRows) {
        const snapshot = eq.question_snapshot || {};
        const qType = snapshot.question_type || eq.question_type;
        const effectiveWeight = Number(
          eq.weight_override ?? snapshot.weight ?? eq.weight ?? 1,
        );
        const ans = answerMap.get(eq.question_id);
        const studentVal = (ans?.answer_value || '').trim();

        if (qType === 'MULTIPLE_CHOICE') {
          const primaryKey = (
            snapshot.answer_key ||
            eq.answer_key ||
            ''
          )
            .trim()
            .toUpperCase();
          const correctOptions = (snapshot.options || []).filter(
            (o: any) => o.is_correct,
          );
          const isCorrect =
            (studentVal && studentVal.toUpperCase() === primaryKey) ||
            correctOptions.some(
              (o: any) =>
                o.option_label.toUpperCase() === studentVal.toUpperCase() ||
                o.id === studentVal,
            );

          const score = isCorrect ? effectiveWeight : 0;
          provisionalScore += score;
          if (ans) {
            await client.query(
              `UPDATE answers SET auto_score = $1, review_state = 'AUTO_GRADED' WHERE id = $2`,
              [score, ans.id],
            );
          }
        } else if (qType === 'TRUE_FALSE') {
          const primaryKey = (
            snapshot.answer_key ||
            eq.answer_key ||
            ''
          )
            .trim()
            .toUpperCase();
          const isCorrect =
            studentVal && studentVal.toUpperCase() === primaryKey;
          const score = isCorrect ? effectiveWeight : 0;
          provisionalScore += score;
          if (ans) {
            await client.query(
              `UPDATE answers SET auto_score = $1, review_state = 'AUTO_GRADED' WHERE id = $2`,
              [score, ans.id],
            );
          }
        } else if (qType === 'SHORT_ANSWER') {
          // D-64: Normalisasi spasi dan huruf kapital
          const normalize = (s: string) =>
            (s || '').trim().toLowerCase().replace(/\s+/g, ' ');
          const normStudent = normalize(studentVal);
          const normPrimary = normalize(
            snapshot.answer_key || eq.answer_key || '',
          );
          const altList: string[] = snapshot.alt_keys || eq.alt_keys || [];
          const normAltList = (Array.isArray(altList) ? altList : []).map(
            normalize,
          );

          const isCorrect =
            normStudent !== '' &&
            (normStudent === normPrimary || normAltList.includes(normStudent));
          const score = isCorrect ? effectiveWeight : 0;
          provisionalScore += score;
          if (ans) {
            await client.query(
              `UPDATE answers SET auto_score = $1, review_state = 'AUTO_GRADED' WHERE id = $2`,
              [score, ans.id],
            );
          }
        } else if (qType === 'ESSAY') {
          unreviewedEssayCount++;
          if (ans) {
            await client.query(
              `UPDATE answers SET auto_score = 0, review_state = 'NEEDS_REVIEW' WHERE id = $1`,
              [ans.id],
            );
          }
        }
      }

      const gradingState =
        unreviewedEssayCount > 0 ? 'NEEDS_REVIEW' : 'FULLY_GRADED';
      const roundedProvisionalScore = Number(provisionalScore.toFixed(2));
      const receivedAtIso = new Date().toISOString();

      await client.query(
        `UPDATE exam_attempts
         SET state = 'SUBMITTED', submitted_at = NOW(), received_at = NOW(),
             arrival_status = $1, has_late_answers = $2,
             provisional_score = $3, grading_state = $4
         WHERE id = $5`,
        [
          arrivalStatus,
          hasLateAnswers,
          roundedProvisionalScore,
          gradingState,
          attemptId,
        ],
      );

      const message =
        arrivalStatus === 'LATE'
          ? 'Ujian dikumpulkan setelah batas waktu operasional (LATE). Lembar jawaban diteruskan ke antrean Guru.'
          : 'Ujian berhasil dikumpulkan.';

      const responseData = {
        attempt_id: attemptId,
        state: 'SUBMITTED',
        arrival_status: arrivalStatus,
        received_at: receivedAtIso,
        provisional_score: roundedProvisionalScore,
        unreviewed_essay_count: unreviewedEssayCount,
        message,
      };

      const fullResponse = {
        success: true,
        data: responseData,
        ...responseData,
      };

      // Simpan status idempotensi COMPLETED
      await client.query(
        `INSERT INTO idempotency_keys (
           attempt_id, scope, key, request_hash, status, response_code, response_body, expires_at
         ) VALUES ($1, 'SUBMIT_ATTEMPT', $2, $3, 'COMPLETED', 200, $4, NOW() + INTERVAL '24 hours')
         ON CONFLICT (attempt_id, scope, key)
         DO UPDATE SET status = 'COMPLETED', response_code = 200, response_body = $4`,
        [attemptId, idempotencyKey, requestHash, JSON.stringify(fullResponse)],
      );

      await client.query('COMMIT');
      return fullResponse;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ============================================================================
  // HELPER: SANITASI DAFTAR BUTIR SOAL & PREFETCH MANIFEST (D-47, D-64, F-02)
  // ============================================================================
  private async getSanitizedExamQuestions(
    examId: string,
    attemptId?: string,
  ) {
    const { rows: examQRows } = await this.db.query(
      `SELECT eq.question_id, eq.display_order, eq.question_snapshot,
              q.question_type, q.content, q.attachment_ref,
              q.attachment_sha256, q.attachment_size_bytes
       FROM exam_questions eq
       JOIN questions q ON q.id = eq.question_id
       WHERE eq.exam_id = $1
       ORDER BY eq.display_order ASC`,
      [examId],
    );

    let answerMap = new Map<
      string,
      { answer_value: string | null; revision_number: number }
    >();

    if (attemptId) {
      const { rows: ansRows } = await this.db.query(
        `SELECT question_id, answer_value, revision_number FROM answers WHERE exam_attempt_id = $1`,
        [attemptId],
      );
      for (const a of ansRows) {
        answerMap.set(a.question_id, {
          answer_value: a.answer_value,
          revision_number: a.revision_number,
        });
      }
    }

    const mediaAssetsMap = new Map<string, any>();
    const sanitizedQuestions = [];

    for (const eq of examQRows) {
      const snapshot = eq.question_snapshot || {};
      const qType = snapshot.question_type || eq.question_type;
      const content = snapshot.content || eq.content;
      const attachmentRef = snapshot.attachment_ref || eq.attachment_ref;

      // Prefetch Manifest F-02
      if (attachmentRef && !mediaAssetsMap.has(attachmentRef)) {
        const sha256 =
          snapshot.attachment_sha256 ||
          eq.attachment_sha256 ||
          crypto.createHash('sha256').update(attachmentRef).digest('hex');
        const sizeBytes = Number(
          snapshot.attachment_size_bytes || eq.attachment_size_bytes || 0,
        );
        const ext = attachmentRef.split('.').pop()?.toLowerCase();
        const mimeType =
          ext === 'png'
            ? 'image/png'
            : ext === 'jpg' || ext === 'jpeg'
              ? 'image/jpeg'
              : 'application/octet-stream';

        mediaAssetsMap.set(attachmentRef, {
          id: `asset_${eq.question_id}`,
          url: attachmentRef,
          checksum_sha256: sha256,
          size_bytes: sizeBytes,
          mime_type: mimeType,
        });
      }

      // Sanitasi Pilihan Ganda (Hapus is_correct secara mutlak!)
      let rawOptions = snapshot.options || [];
      if (
        (!rawOptions || rawOptions.length === 0) &&
        (qType === 'MULTIPLE_CHOICE' || qType === 'TRUE_FALSE')
      ) {
        const { rows: dbOptions } = await this.db.query(
          `SELECT id, option_label, content, display_order FROM question_options WHERE question_id = $1 ORDER BY display_order ASC`,
          [eq.question_id],
        );
        rawOptions = dbOptions;
      }

      const sanitizedOptions = (rawOptions || []).map((opt: any) => ({
        id: opt.id,
        option_label: opt.option_label,
        label: opt.option_label,
        content: opt.content,
        display_order: opt.display_order,
      }));

      const existingAns = answerMap.get(eq.question_id);

      sanitizedQuestions.push({
        id: eq.question_id,
        display_order: eq.display_order,
        question_type: qType,
        content: content,
        attachment_ref: attachmentRef || null,
        server_revision: existingAns ? existingAns.revision_number : 0,
        current_answer: existingAns ? existingAns.answer_value : null,
        options: sanitizedOptions,
      });
    }

    return {
      questions: sanitizedQuestions,
      media_assets: Array.from(mediaAssetsMap.values()),
    };
  }

  // ============================================================================
  // 5. VISIBILITAS HASIL PENGERJAAN SISWA (D-54)
  // ============================================================================
  async getAttemptResult(attemptId: string, student: StudentJwtPayload) {
    const { rows: attempts } = await this.db.query(
      `SELECT ea.id AS attempt_id, ea.exam_id, ea.student_id, ea.state,
              ea.is_published, ea.published_at, ea.provisional_score, ea.final_score,
              e.title AS exam_title
       FROM exam_attempts ea
       JOIN exams e ON e.id = ea.exam_id
       WHERE ea.id = $1`,
      [attemptId],
    );

    if (attempts.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'ATTEMPT_NOT_FOUND',
        error: 'Not Found',
        reason: 'Sesi pengerjaan tidak ditemukan.',
      });
    }

    const attempt = attempts[0];

    if (attempt.student_id !== student.sub) {
      throw new ForbiddenException({
        statusCode: 403,
        message: 'ATTEMPT_FORBIDDEN',
        error: 'Forbidden',
        reason: 'Bukan sesi pengerjaan milik siswa yang bersangkutan.',
      });
    }

    // Kasus 1: Belum Dipublikasikan (is_published == false) -> Tampilkan Nilai Sementara
    if (!attempt.is_published) {
      const { rows: essayCounts } = await this.db.query(
        `SELECT COUNT(*)::int AS count
         FROM answers a
         JOIN questions q ON q.id = a.question_id
         WHERE a.exam_attempt_id = $1 AND q.question_type = 'ESSAY' AND a.review_state = 'NEEDS_REVIEW'`,
        [attemptId],
      );

      const unreviewedCount = Number(essayCounts[0]?.count) || 0;

      return {
        success: true,
        data: {
          attempt_id: attempt.attempt_id,
          exam_title: attempt.exam_title,
          is_published: false,
          provisional_score:
            attempt.provisional_score !== null
              ? Number(attempt.provisional_score)
              : 0,
          unreviewed_essay_count: unreviewedCount,
          status_message: `Nilai Masih Sementara Otomatis. Terdapat ${unreviewedCount} butir soal esai yang menunggu pemeriksaan Guru (D-54).`,
        },
      };
    }

    // Kasus 2: Sudah Dipublikasikan (is_published == true) -> Tampilkan Nilai Akhir Resmi & Rincian
    const { rows: answers } = await this.db.query(
      `SELECT eq.question_id,
              eq.display_order,
              q.question_type,
              q.content,
              a.answer_value AS student_answer,
              COALESCE(a.final_score, a.auto_score, 0) AS score,
              a.teacher_notes
       FROM exam_questions eq
       JOIN questions q ON q.id = eq.question_id
       LEFT JOIN answers a ON a.exam_attempt_id = $1 AND a.question_id = eq.question_id
       WHERE eq.exam_id = $2
       ORDER BY eq.display_order ASC`,
      [attemptId, attempt.exam_id],
    );

    const formattedAnswers = answers.map((r) => ({
      question_id: r.question_id,
      display_order: r.display_order,
      question_type: r.question_type,
      content: r.content,
      student_answer: r.student_answer ?? null,
      score: Number(r.score),
      teacher_notes: r.teacher_notes || null,
    }));

    return {
      success: true,
      data: {
        attempt_id: attempt.attempt_id,
        exam_title: attempt.exam_title,
        is_published: true,
        published_at: attempt.published_at,
        final_score: Number(attempt.final_score),
        answers: formattedAnswers,
      },
    };
  }

  // ============================================================================
  // 6. KUERI DAFTAR UJIAN TERBUKA SISWA (GET /student-exam/exams - A04 ST4-13)
  // ============================================================================
  async getAvailableExams(student: StudentJwtPayload) {
    const { rows: sessionRows } = await this.db.query(
      `SELECT is_manually_closed, lock_time FROM operational_sessions WHERE is_singleton = TRUE LIMIT 1`,
    );
    const session = sessionRows[0] || { is_manually_closed: false, lock_time: '16:00:00' };
    let sessionStatus = 'OPEN';
    if (session.is_manually_closed) {
      sessionStatus = 'LOCKED_MANUAL';
    } else if (session.lock_time) {
      const timeZone = 'Asia/Makassar';
      const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
      const currentTimeStr = formatter.format(new Date());
      const lockStr = session.lock_time.length === 5 ? `${session.lock_time}:00` : session.lock_time;
      if (currentTimeStr >= lockStr) {
        sessionStatus = 'LOCKED_SCHEDULE';
      }
    }

    const { rows: examRows } = await this.db.query(
      `SELECT e.id AS exam_id, e.title, s.name AS subject_name,
              eca.access_status, eca.is_manual_override, eca.manual_override_status,
              (SELECT COUNT(*)::int FROM exam_questions eq WHERE eq.exam_id = e.id) AS question_count
       FROM exam_class_accesses eca
       JOIN exams e ON e.id = eca.exam_id
       JOIN subjects s ON s.id = e.subject_id
       WHERE eca.class_group_id = $1 AND e.is_archived = FALSE
       ORDER BY e.created_at DESC`,
      [student.class_group_id],
    );

    const formattedExams = [];
    for (const row of examRows) {
      const evalResult = await this.examAccessService.evaluateAccess({
        student_id: student.sub,
        exam_id: row.exam_id,
      });

      const { rows: attemptRows } = await this.db.query(
        `SELECT id, state FROM exam_attempts WHERE student_id = $1 AND exam_id = $2 ORDER BY attempt_number DESC, started_at DESC LIMIT 1`,
        [student.sub, row.exam_id],
      );

      const hasInProgress = attemptRows.length > 0 && attemptRows[0].state === 'IN_PROGRESS';
      const inProgressId = hasInProgress ? attemptRows[0].id : null;

      let badge = 'Belum Dibuka';
      if (row.access_status === 'OPEN') badge = 'Sedang Dibuka';
      else if (row.access_status === 'ACCESS_CLOSED') badge = 'Akses Ditutup';
      else if (row.access_status === 'COMPLETED') badge = 'Selesai';

      formattedExams.push({
        exam_id: row.exam_id,
        title: row.title,
        subject_name: row.subject_name,
        question_count: row.question_count,
        access_status: row.access_status,
        can_start: evalResult.allowed,
        has_in_progress_attempt: hasInProgress,
        in_progress_attempt_id: inProgressId,
        status_badge: badge,
      });
    }

    return {
      session_status: sessionStatus,
      exams: formattedExams,
    };
  }
}
