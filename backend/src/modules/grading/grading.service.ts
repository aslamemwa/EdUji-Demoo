import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { BatchGradeAnswersDto } from './dto/batch-grade-answers.dto';
import { GradeAnswerDto } from './dto/grade-answer.dto';
import { PublishExamDto } from './dto/publish-exam.dto';

@Injectable()
export class GradingService {
  constructor(private readonly db: DatabaseService) {}

  // ============================================================================
  // 1. ANTREAN PENILAIAN GURU (GRADING QUEUE)
  // ============================================================================
  async getGradingQueue(
    examId: string,
    query: {
      class_group_id?: string;
      grading_state?: string;
      arrival_status?: string;
      is_published?: boolean | string;
    },
  ) {
    const conditions: string[] = ['ea.exam_id = $1', "ea.state = 'SUBMITTED'"];
    const values: any[] = [examId];
    let idx = 2;

    if (query.class_group_id) {
      conditions.push(`ea.class_group_id = $${idx++}`);
      values.push(query.class_group_id);
    }

    if (query.grading_state) {
      conditions.push(`ea.grading_state = $${idx++}`);
      values.push(query.grading_state);
    }

    if (query.arrival_status) {
      conditions.push(`ea.arrival_status = $${idx++}`);
      values.push(query.arrival_status);
    }

    if (query.is_published !== undefined) {
      const isPublishedBool =
        query.is_published === true || query.is_published === 'true';
      conditions.push(`ea.is_published = $${idx++}`);
      values.push(isPublishedBool);
    }

    const sql = `
      SELECT ea.id AS attempt_id,
             ea.student_id,
             s.student_id AS student_nis,
             s.full_name AS student_name,
             ea.class_group_id,
             cg.name AS class_name,
             ea.attempt_number,
             ea.state,
             ea.arrival_status,
             ea.provisional_score,
             ea.final_score,
             ea.grading_state,
             ea.is_published,
             ea.published_at,
             ea.submitted_at,
             (
               SELECT COUNT(*)::int
               FROM answers a
               JOIN questions q ON q.id = a.question_id
               WHERE a.exam_attempt_id = ea.id
                 AND q.question_type = 'ESSAY'
                 AND a.review_state = 'NEEDS_REVIEW'
             ) AS unreviewed_essay_count
      FROM exam_attempts ea
      JOIN students s ON s.id = ea.student_id
      JOIN class_groups cg ON cg.id = ea.class_group_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY cg.name ASC, s.full_name ASC, ea.submitted_at ASC
    `;

    const { rows } = await this.db.query(sql, values);

    const formatted = rows.map((r) => ({
      attempt_id: r.attempt_id,
      student_id: r.student_id,
      student_nis: r.student_nis,
      student_name: r.student_name,
      class_group_id: r.class_group_id,
      class_name: r.class_name,
      attempt_number: r.attempt_number,
      state: r.state,
      arrival_status: r.arrival_status,
      provisional_score:
        r.provisional_score !== null ? Number(r.provisional_score) : null,
      final_score: r.final_score !== null ? Number(r.final_score) : null,
      grading_state: r.grading_state,
      is_published: r.is_published,
      published_at: r.published_at,
      submitted_at: r.submitted_at,
      unreviewed_essay_count: Number(r.unreviewed_essay_count) || 0,
    }));

    return {
      success: true,
      data: formatted,
    };
  }

  // ============================================================================
  // 2. LEMBAR PERIKSA DETAIL PENGERJAAN SISWA (ATTEMPT DETAIL FOR GRADING)
  // ============================================================================
  async getAttemptDetailForGrading(attemptId: string) {
    const { rows: attemptRows } = await this.db.query(
      `SELECT ea.id AS attempt_id,
              ea.exam_id,
              e.title AS exam_title,
              ea.student_id,
              s.student_id AS student_nis,
              s.full_name AS student_name,
              ea.class_group_id,
              cg.name AS class_name,
              ea.attempt_number,
              ea.state,
              ea.arrival_status,
              ea.provisional_score,
              ea.final_score,
              ea.grading_state,
              ea.is_published,
              ea.published_at,
              ea.submitted_at
       FROM exam_attempts ea
       JOIN exams e ON e.id = ea.exam_id
       JOIN students s ON s.id = ea.student_id
       JOIN class_groups cg ON cg.id = ea.class_group_id
       WHERE ea.id = $1`,
      [attemptId],
    );

    if (attemptRows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'ATTEMPT_NOT_FOUND',
        error: 'Not Found',
        reason: 'Lembar pengerjaan siswa tidak ditemukan.',
      });
    }

    const attempt = attemptRows[0];

    const { rows: questionRows } = await this.db.query(
      `SELECT eq.question_id,
              eq.display_order,
              eq.weight_override,
              eq.question_snapshot,
              q.question_type,
              q.content,
              q.weight,
              q.answer_key,
              q.alt_keys,
              a.id AS answer_id,
              a.answer_value,
              a.auto_score,
              a.final_score,
              a.review_state,
              a.teacher_notes,
              a.graded_by,
              u.full_name AS graded_by_name,
              a.arrival_status
       FROM exam_questions eq
       JOIN questions q ON q.id = eq.question_id
       LEFT JOIN answers a ON a.exam_attempt_id = $1 AND a.question_id = eq.question_id
       LEFT JOIN users u ON u.id = a.graded_by
       WHERE eq.exam_id = $2
       ORDER BY eq.display_order ASC`,
      [attemptId, attempt.exam_id],
    );

    const formattedAnswers = questionRows.map((row) => {
      const snapshot = row.question_snapshot || {};
      const maxWeight = Number(
        row.weight_override ?? snapshot.weight ?? row.weight ?? 1.0,
      );
      const effectiveScore =
        row.final_score !== null && row.final_score !== undefined
          ? Number(row.final_score)
          : row.auto_score !== null && row.auto_score !== undefined
            ? Number(row.auto_score)
            : 0;

      return {
        question_id: row.question_id,
        display_order: row.display_order,
        question_type: snapshot.question_type || row.question_type,
        content: snapshot.content || row.content,
        max_score: maxWeight,
        answer_key: snapshot.answer_key || row.answer_key || null,
        alt_keys: snapshot.alt_keys || row.alt_keys || [],
        options: snapshot.options || [],
        answer_id: row.answer_id || null,
        answer_value: row.answer_value ?? null,
        student_answer: row.answer_value ?? null,
        auto_score: row.auto_score !== null ? Number(row.auto_score) : null,
        final_score: row.final_score !== null ? Number(row.final_score) : null,
        effective_score: effectiveScore,
        review_state: row.review_state || 'NEEDS_REVIEW',
        teacher_notes: row.teacher_notes || null,
        graded_by: row.graded_by || null,
        graded_by_name: row.graded_by_name || null,
        arrival_status: row.arrival_status || attempt.arrival_status,
      };
    });

    const attemptData = {
      attempt_id: attempt.attempt_id,
      exam_id: attempt.exam_id,
      exam_title: attempt.exam_title,
      student_id: attempt.student_id,
      student_nis: attempt.student_nis,
      student_name: attempt.student_name,
      class_group_id: attempt.class_group_id,
      class_name: attempt.class_name,
      attempt_number: attempt.attempt_number,
      state: attempt.state,
      arrival_status: attempt.arrival_status,
      provisional_score:
        attempt.provisional_score !== null
          ? Number(attempt.provisional_score)
          : null,
      final_score:
        attempt.final_score !== null ? Number(attempt.final_score) : null,
      grading_state: attempt.grading_state,
      is_published: attempt.is_published,
      published_at: attempt.published_at,
      submitted_at: attempt.submitted_at,
      answers: formattedAnswers,
    };

    return {
      success: true,
      data: attemptData,
    };
  }

  // ============================================================================
  // 3. KOREKSI NILAI BUTIR SOAL (GRADE INDIVIDUAL ANSWER)
  // ============================================================================
  async gradeAnswer(
    attemptId: string,
    answerId: string,
    dto: GradeAnswerDto,
    teacherId: string,
  ) {
    // 1. Validasi Attempt
    const { rows: attemptRows } = await this.db.query(
      `SELECT id, exam_id, state FROM exam_attempts WHERE id = $1`,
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
    if (attempt.state !== 'SUBMITTED') {
      throw new BadRequestException({
        statusCode: 400,
        message: 'ATTEMPT_NOT_SUBMITTED',
        error: 'Bad Request',
        reason: 'Hanya lembar jawaban yang sudah dikumpulkan yang dapat dinilai.',
      });
    }

    // 2. Validasi Answer & Bobot Maksimal Soal
    const { rows: ansRows } = await this.db.query(
      `SELECT a.id, a.exam_attempt_id, a.exam_id, a.question_id,
              eq.weight_override, eq.question_snapshot, q.weight
       FROM answers a
       JOIN exam_questions eq ON eq.exam_id = a.exam_id AND eq.question_id = a.question_id
       JOIN questions q ON q.id = a.question_id
       WHERE a.id = $1 AND a.exam_attempt_id = $2`,
      [answerId, attemptId],
    );

    if (ansRows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'ANSWER_NOT_FOUND',
        error: 'Not Found',
        reason: 'Butir jawaban tidak ditemukan pada sesi pengerjaan ini.',
      });
    }

    const ans = ansRows[0];
    const maxWeight = Number(
      ans.weight_override ?? ans.question_snapshot?.weight ?? ans.weight ?? 1.0,
    );

    if (dto.final_score < 0 || dto.final_score > maxWeight) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'SCORE_EXCEEDS_MAX_WEIGHT',
        error: 'Bad Request',
        reason: `Nilai tidak boleh melebihi bobot maksimal butir soal (${maxWeight}) atau kurang dari 0.`,
      });
    }

    // 3. Update Jawaban
    await this.db.query(
      `UPDATE answers
       SET final_score = $1, teacher_notes = $2, review_state = 'REVIEWED', graded_by = $3
       WHERE id = $4`,
      [dto.final_score, dto.teacher_notes || null, teacherId, answerId],
    );

    // 4. Rekalkulasi Otomatis Status Sesi Ujian (grading_state & final_score)
    await this.recalculateAttemptScoreAndState(attemptId, attempt.exam_id);

    return {
      success: true,
      message: 'Nilai butir soal berhasil disimpan.',
      data: {
        answer_id: answerId,
        final_score: dto.final_score,
        teacher_notes: dto.teacher_notes || null,
      },
    };
  }

  // ============================================================================
  // 4. KOREKSI NILAI BATCH (BATCH GRADE ANSWERS)
  // ============================================================================
  async batchGradeAnswers(
    attemptId: string,
    dto: BatchGradeAnswersDto,
    teacherId: string,
  ) {
    const { rows: attemptRows } = await this.db.query(
      `SELECT id, exam_id, state FROM exam_attempts WHERE id = $1`,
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
    if (attempt.state !== 'SUBMITTED') {
      throw new BadRequestException({
        statusCode: 400,
        message: 'ATTEMPT_NOT_SUBMITTED',
        error: 'Bad Request',
      });
    }

    const pool = this.db.getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      for (const item of dto.grades) {
        const { rows: ansRows } = await client.query(
          `SELECT a.id, eq.weight_override, eq.question_snapshot, q.weight
           FROM answers a
           JOIN exam_questions eq ON eq.exam_id = a.exam_id AND eq.question_id = a.question_id
           JOIN questions q ON q.id = a.question_id
           WHERE a.id = $1 AND a.exam_attempt_id = $2`,
          [item.answer_id, attemptId],
        );

        if (ansRows.length === 0) {
          throw new NotFoundException({
            statusCode: 404,
            message: 'ANSWER_NOT_FOUND',
            error: 'Not Found',
            reason: `Butir jawaban ${item.answer_id} tidak ditemukan.`,
          });
        }

        const ans = ansRows[0];
        const maxWeight = Number(
          ans.weight_override ?? ans.question_snapshot?.weight ?? ans.weight ?? 1.0,
        );

        if (item.final_score < 0 || item.final_score > maxWeight) {
          throw new BadRequestException({
            statusCode: 400,
            message: 'SCORE_EXCEEDS_MAX_WEIGHT',
            error: 'Bad Request',
            reason: `Nilai untuk butir ${item.answer_id} melebihi bobot maksimal (${maxWeight}).`,
          });
        }

        await client.query(
          `UPDATE answers
           SET final_score = $1, teacher_notes = $2, review_state = 'REVIEWED', graded_by = $3
           WHERE id = $4`,
          [item.final_score, item.teacher_notes || null, teacherId, item.answer_id],
        );
      }

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    // Rekalkulasi status & skor akhir
    await this.recalculateAttemptScoreAndState(attemptId, attempt.exam_id);

    return {
      success: true,
      message: 'Nilai butir soal berhasil diperbarui secara massal.',
      data: {
        graded_count: dto.grades.length,
      },
    };
  }

  // ============================================================================
  // 5. PUBLIKASI HASIL UJIAN INDIVIDUAL (PUBLISH ATTEMPT)
  // ============================================================================
  async publishAttempt(attemptId: string, teacherId: string) {
    const { rows: attempts } = await this.db.query(
      `SELECT id, state, grading_state, final_score, is_published, published_at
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

    if (attempt.state !== 'SUBMITTED') {
      throw new BadRequestException({
        statusCode: 400,
        message: 'ATTEMPT_NOT_SUBMITTED',
        error: 'Bad Request',
      });
    }

    if (attempt.grading_state !== 'FULLY_GRADED' || attempt.final_score === null) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'ATTEMPT_NOT_FULLY_GRADED',
        error: 'Bad Request',
        reason: 'Lembar pengerjaan belum selesai diperiksa seluruhnya.',
      });
    }

    const { rows: updated } = await this.db.query(
      `UPDATE exam_attempts
       SET is_published = TRUE, published_at = NOW()
       WHERE id = $1
       RETURNING id, is_published, published_at, final_score`,
      [attemptId],
    );

    return {
      success: true,
      message: 'Hasil ujian siswa berhasil dipublikasikan.',
      data: {
        attempt_id: updated[0].id,
        is_published: updated[0].is_published,
        published_at: updated[0].published_at,
        final_score: Number(updated[0].final_score),
      },
    };
  }

  // ============================================================================
  // 6. PUBLIKASI HASIL UJIAN MASSAL (PUBLISH EXAM BATCH)
  // ============================================================================
  async publishExam(
    examId: string,
    dto: PublishExamDto,
    teacherId: string,
  ) {
    let sql = `
      UPDATE exam_attempts
      SET is_published = TRUE, published_at = NOW()
      WHERE exam_id = $1
        AND state = 'SUBMITTED'
        AND grading_state = 'FULLY_GRADED'
        AND final_score IS NOT NULL
        AND is_published = FALSE
    `;
    const params: any[] = [examId];

    if (dto.class_group_id) {
      sql += ' AND class_group_id = $2';
      params.push(dto.class_group_id);
    }

    sql += ' RETURNING id';

    const { rows } = await this.db.query(sql, params);

    return {
      success: true,
      message: `${rows.length} hasil ujian siswa berhasil dipublikasikan.`,
      data: {
        published_count: rows.length,
      },
    };
  }

  // ============================================================================
  // 7. PEMBATALAN PUBLIKASI HASIL UJIAN (UNPUBLISH ATTEMPT)
  // ============================================================================
  async unpublishAttempt(attemptId: string, teacherId: string) {
    const { rows: attempts } = await this.db.query(
      `SELECT id, is_published FROM exam_attempts WHERE id = $1`,
      [attemptId],
    );

    if (attempts.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'ATTEMPT_NOT_FOUND',
        error: 'Not Found',
      });
    }

    const { rows: updated } = await this.db.query(
      `UPDATE exam_attempts
       SET is_published = FALSE, published_at = NULL
       WHERE id = $1
       RETURNING id, is_published, published_at`,
      [attemptId],
    );

    return {
      success: true,
      message: 'Publikasi hasil ujian berhasil dibatalkan.',
      data: {
        attempt_id: updated[0].id,
        is_published: updated[0].is_published,
        published_at: updated[0].published_at,
      },
    };
  }

  // ============================================================================
  // HELPER: REKALKULASI SKOR AKHIR DAN STATUS (RECALCULATE SCORE & STATE)
  // ============================================================================
  private async recalculateAttemptScoreAndState(
    attemptId: string,
    examId: string,
  ) {
    // Ambil seluruh butir soal resmi pada ujian dan jawaban siswa
    const { rows: qRows } = await this.db.query(
      `SELECT eq.question_id, q.question_type, a.id AS answer_id, a.auto_score, a.final_score, a.review_state
       FROM exam_questions eq
       JOIN questions q ON q.id = eq.question_id
       LEFT JOIN answers a ON a.exam_attempt_id = $1 AND a.question_id = eq.question_id
       WHERE eq.exam_id = $2`,
      [attemptId, examId],
    );

    // Cek apakah ada soal esai yang belum dinilai
    const unreviewedEssayCount = qRows.filter(
      (r) =>
        r.question_type === 'ESSAY' &&
        (!r.answer_id || r.review_state === 'NEEDS_REVIEW'),
    ).length;

    if (unreviewedEssayCount === 0) {
      // Seluruh butir esai sudah dinilai -> akumulasikan final_score
      let totalScore = 0;
      for (const r of qRows) {
        if (r.answer_id) {
          const itemScore =
            r.final_score !== null && r.final_score !== undefined
              ? Number(r.final_score)
              : r.auto_score !== null && r.auto_score !== undefined
                ? Number(r.auto_score)
                : 0;
          totalScore += itemScore;
        }
      }

      const roundedFinalScore = Number(totalScore.toFixed(2));

      await this.db.query(
        `UPDATE exam_attempts
         SET final_score = $1, grading_state = 'FULLY_GRADED'
         WHERE id = $2`,
        [roundedFinalScore, attemptId],
      );
    } else {
      await this.db.query(
        `UPDATE exam_attempts
         SET grading_state = 'NEEDS_REVIEW'
         WHERE id = $1`,
        [attemptId],
      );
    }
  }
}
