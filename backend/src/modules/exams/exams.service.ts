import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { AddExamQuestionDto } from './dto/add-exam-question.dto';
import { BatchAddExamQuestionsDto } from './dto/batch-add-exam-questions.dto';
import { CreateExamDto } from './dto/create-exam.dto';
import { ReorderExamQuestionsDto } from './dto/reorder-exam-questions.dto';
import { UpdateExamDto } from './dto/update-exam.dto';

@Injectable()
export class ExamsService {
  constructor(private readonly db: DatabaseService) {}

  // ============================================================================
  // 1. QUERY WADAH UJIAN
  // ============================================================================
  async getExams(query: { subject_id?: string; is_archived?: boolean }) {
    const conditions: string[] = ['1=1'];
    const values: any[] = [];
    let idx = 1;

    if (query.is_archived !== undefined) {
      conditions.push(`e.is_archived = $${idx++}`);
      values.push(query.is_archived);
    } else {
      conditions.push(`e.is_archived = FALSE`);
    }

    if (query.subject_id) {
      conditions.push(`e.subject_id = $${idx++}`);
      values.push(query.subject_id);
    }

    const sql = `
      SELECT e.id, e.title, e.subject_id, e.created_by, e.is_archived,
             e.created_at, e.updated_at,
             s.name AS subject_name,
             u.full_name AS creator_name,
             COUNT(eq.id)::int AS total_questions,
             COALESCE(SUM(COALESCE(eq.weight_override, (eq.question_snapshot->>'weight')::numeric, 1.0)), 0)::numeric(5,2) AS total_weight
      FROM exams e
      JOIN subjects s ON s.id = e.subject_id
      JOIN users u ON u.id = e.created_by
      LEFT JOIN exam_questions eq ON eq.exam_id = e.id
      WHERE ${conditions.join(' AND ')}
      GROUP BY e.id, s.name, u.full_name
      ORDER BY e.created_at DESC
    `;

    const { rows } = await this.db.query(sql, values);
    return rows;
  }

  async getExamById(id: string) {
    const { rows } = await this.db.query(
      `SELECT e.id, e.title, e.subject_id, e.created_by, e.is_archived,
              e.created_at, e.updated_at,
              s.name AS subject_name,
              u.full_name AS creator_name
       FROM exams e
       JOIN subjects s ON s.id = e.subject_id
       JOIN users u ON u.id = e.created_by
       WHERE e.id = $1`,
      [id],
    );

    if (rows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Ujian tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const exam = rows[0];

    const { rows: questions } = await this.db.query(
      `SELECT eq.id, eq.exam_id, eq.question_id, eq.display_order,
              eq.weight_override, eq.question_snapshot,
              q.content AS current_content, q.question_type, q.weight AS current_weight,
              q.is_active AS question_is_active
       FROM exam_questions eq
       JOIN questions q ON q.id = eq.question_id
       WHERE eq.exam_id = $1
       ORDER BY eq.display_order ASC`,
      [id],
    );

    return {
      ...exam,
      questions,
    };
  }

  // ============================================================================
  // 2. PEMBUATAN & PEMBARUAN WADAH UJIAN
  // ============================================================================
  async createExam(dto: CreateExamDto, userId: string) {
    const { rows: subject } = await this.db.query(
      `SELECT id FROM subjects WHERE id = $1`,
      [dto.subject_id],
    );

    if (subject.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Mata pelajaran tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const { rows } = await this.db.query(
      `INSERT INTO exams (title, subject_id, created_by)
       VALUES ($1, $2, $3)
       RETURNING id, title, subject_id, created_by, is_archived, created_at, updated_at`,
      [dto.title.trim(), dto.subject_id, userId],
    );

    return rows[0];
  }

  async updateExam(id: string, dto: UpdateExamDto) {
    const { rows: existing } = await this.db.query(
      `SELECT id, title, is_archived FROM exams WHERE id = $1`,
      [id],
    );

    if (existing.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Ujian tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (dto.title !== undefined) {
      fields.push(`title = $${idx++}`);
      values.push(dto.title.trim());
    }

    if (dto.is_archived !== undefined) {
      fields.push(`is_archived = $${idx++}`);
      values.push(dto.is_archived);
    }

    if (fields.length === 0) {
      return existing[0];
    }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const query = `
      UPDATE exams
      SET ${fields.join(', ')}
      WHERE id = $${idx}
      RETURNING id, title, subject_id, created_by, is_archived, created_at, updated_at
    `;

    const { rows } = await this.db.query(query, values);
    return rows[0];
  }

  async deleteExam(id: string) {
    const { rows: existing } = await this.db.query(
      `SELECT id FROM exams WHERE id = $1`,
      [id],
    );

    if (existing.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Ujian tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const { rows: attempts } = await this.db.query(
      `SELECT COUNT(*)::int AS count FROM exam_attempts WHERE exam_id = $1`,
      [id],
    );

    if (attempts[0].count > 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'EXAM_HAS_ATTEMPTS',
        error: 'Tidak dapat menghapus ujian yang sudah memiliki riwayat pengerjaan siswa.',
      });
    }

    const { rows: scheduled } = await this.db.query(
      `SELECT COUNT(*)::int AS count FROM exam_class_accesses WHERE exam_id = $1`,
      [id],
    );

    if (scheduled[0].count > 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'EXAM_SCHEDULED',
        error: 'Tidak dapat menghapus ujian yang sudah dijadwalkan pada kelas.',
      });
    }

    const pool = this.db.getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      await client.query(`DELETE FROM exam_questions WHERE exam_id = $1`, [id]);
      await client.query(`DELETE FROM exams WHERE id = $1`, [id]);
      await client.query('COMMIT');

      return { success: true, message: 'Wadah ujian berhasil dihapus.' };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ============================================================================
  // 3. ASOSIASI BUTIR SOAL KE UJIAN & PEMBEKUAN SNAPSHOT (OQ-25)
  // ============================================================================
  private async buildQuestionSnapshot(questionId: string) {
    const { rows: qRows } = await this.db.query(
      `SELECT id, subject_id, question_type, content, weight,
              answer_key, alt_keys, attachment_ref
       FROM questions WHERE id = $1`,
      [questionId],
    );

    if (qRows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Butir soal tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const { rows: optRows } = await this.db.query(
      `SELECT id, option_label, content, is_correct, display_order
       FROM question_options WHERE question_id = $1
       ORDER BY display_order ASC, option_label ASC`,
      [questionId],
    );

    return {
      ...qRows[0],
      options: optRows,
      frozen_at: new Date().toISOString(),
    };
  }

  async addQuestionToExam(examId: string, dto: AddExamQuestionDto) {
    await this.getExamById(examId);

    const { rows: conflictQ } = await this.db.query(
      `SELECT id FROM exam_questions WHERE exam_id = $1 AND question_id = $2`,
      [examId, dto.question_id],
    );

    if (conflictQ.length > 0) {
      throw new ConflictException({
        statusCode: 409,
        message: 'Soal sudah terdaftar dalam ujian ini.',
        error: 'Conflict',
      });
    }

    let displayOrder = dto.display_order;
    if (displayOrder !== undefined) {
      const { rows: conflictOrder } = await this.db.query(
        `SELECT id FROM exam_questions WHERE exam_id = $1 AND display_order = $2`,
        [examId, displayOrder],
      );
      if (conflictOrder.length > 0) {
        throw new ConflictException({
          statusCode: 409,
          message: 'Nomor urut display_order sudah digunakan pada ujian ini.',
          error: 'Conflict',
        });
      }
    } else {
      const { rows: maxRow } = await this.db.query(
        `SELECT COALESCE(MAX(display_order), 0) + 1 AS next_order
         FROM exam_questions WHERE exam_id = $1`,
        [examId],
      );
      displayOrder = maxRow[0].next_order;
    }

    const snapshot = await this.buildQuestionSnapshot(dto.question_id);

    const { rows } = await this.db.query(
      `INSERT INTO exam_questions (
         exam_id, question_id, display_order, weight_override, question_snapshot
       )
       VALUES ($1, $2, $3, $4, $5::jsonb)
       RETURNING id, exam_id, question_id, display_order, weight_override, question_snapshot`,
      [
        examId,
        dto.question_id,
        displayOrder,
        dto.weight_override !== undefined ? dto.weight_override : null,
        JSON.stringify(snapshot),
      ],
    );

    return rows[0];
  }

  async batchAddQuestionsToExam(examId: string, dto: BatchAddExamQuestionsDto) {
    await this.getExamById(examId);

    const pool = this.db.getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const { rows: maxRow } = await client.query(
        `SELECT COALESCE(MAX(display_order), 0) AS max_order
         FROM exam_questions WHERE exam_id = $1`,
        [examId],
      );
      let currentMaxOrder = maxRow[0].max_order;

      const inserted = [];

      for (const item of dto.questions) {
        // Cek duplikasi di ujian
        const { rows: conflictQ } = await client.query(
          `SELECT id FROM exam_questions WHERE exam_id = $1 AND question_id = $2`,
          [examId, item.question_id],
        );

        if (conflictQ.length > 0) {
          throw new ConflictException({
            statusCode: 409,
            message: `Soal dengan id ${item.question_id} sudah terdaftar dalam ujian ini.`,
            error: 'Conflict',
          });
        }

        let order = item.display_order;
        if (order === undefined) {
          currentMaxOrder += 1;
          order = currentMaxOrder;
        }

        const snapshot = await this.buildQuestionSnapshot(item.question_id);

        const res = await client.query(
          `INSERT INTO exam_questions (
             exam_id, question_id, display_order, weight_override, question_snapshot
           )
           VALUES ($1, $2, $3, $4, $5::jsonb)
           RETURNING id, exam_id, question_id, display_order, weight_override, question_snapshot`,
          [
            examId,
            item.question_id,
            order,
            item.weight_override !== undefined ? item.weight_override : null,
            JSON.stringify(snapshot),
          ],
        );
        inserted.push(res.rows[0]);
      }

      await client.query('COMMIT');
      return inserted;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async removeQuestionFromExam(examId: string, questionId: string) {
    await this.getExamById(examId);

    const { rows: attempts } = await this.db.query(
      `SELECT COUNT(*)::int AS count FROM exam_attempts WHERE exam_id = $1`,
      [examId],
    );

    if (attempts[0].count > 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'EXAM_IN_USE',
        error: 'Tidak dapat mengubah soal ujian yang sudah memiliki riwayat pengerjaan siswa.',
      });
    }

    const { rowCount } = await this.db.query(
      `DELETE FROM exam_questions WHERE exam_id = $1 AND question_id = $2`,
      [examId, questionId],
    );

    if (rowCount === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Soal tidak tertaut pada ujian ini.',
        error: 'Not Found',
      });
    }

    return {
      success: true,
      message: 'Tautan soal berhasil dihapus dari ujian.',
    };
  }

  // ============================================================================
  // 4. PENYUSUNAN ULANG URUTAN SOAL (ATOMIC REORDER)
  // ============================================================================
  async reorderExamQuestions(examId: string, dto: ReorderExamQuestionsDto) {
    await this.getExamById(examId);

    const { rows: attempts } = await this.db.query(
      `SELECT COUNT(*)::int AS count FROM exam_attempts WHERE exam_id = $1`,
      [examId],
    );

    if (attempts[0].count > 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'EXAM_IN_USE',
        error: 'Tidak dapat mengubah urutan soal ujian yang sudah memiliki riwayat pengerjaan siswa.',
      });
    }

    const pool = this.db.getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Langkah 1: Geser urutan sementara ke nilai negatif untuk menghindari benturan uq_exam_questions_display_order
      await client.query(
        `UPDATE exam_questions
         SET display_order = - (display_order + 1000)
         WHERE exam_id = $1`,
        [examId],
      );

      // Langkah 2: Tetapkan display_order baru sesuai daftar
      for (const item of dto.items) {
        const { rowCount } = await client.query(
          `UPDATE exam_questions
           SET display_order = $1
           WHERE exam_id = $2 AND question_id = $3`,
          [item.display_order, examId, item.question_id],
        );

        if (rowCount === 0) {
          throw new NotFoundException({
            statusCode: 404,
            message: `Soal ${item.question_id} tidak ditemukan pada ujian ini.`,
            error: 'Not Found',
          });
        }
      }

      await client.query('COMMIT');

      // Ambil hasil urutan terbaru
      const { rows: updatedQuestions } = await this.db.query(
        `SELECT id, exam_id, question_id, display_order, weight_override
         FROM exam_questions
         WHERE exam_id = $1
         ORDER BY display_order ASC`,
        [examId],
      );

      return updatedQuestions;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ============================================================================
  // PEMANTAUAN ATTEMPT READ-ONLY (D-71)
  // ============================================================================
  async getExamMonitoring(examId: string, classGroupId?: string) {
    const conditions = ['ea.exam_id = $1'];
    const values: any[] = [examId];

    if (classGroupId) {
      conditions.push('ea.class_group_id = $2');
      values.push(classGroupId);
    }

    const sql = `
      SELECT ea.id AS attempt_id,
             ea.student_id,
             s.student_id AS student_nis,
             s.full_name AS student_name,
             cg.name AS class_name,
             ea.class_group_id,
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
    return rows;
  }
}
