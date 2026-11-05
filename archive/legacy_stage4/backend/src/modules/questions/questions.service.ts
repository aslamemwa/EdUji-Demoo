import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';

@Injectable()
export class QuestionsService {
  constructor(private readonly db: DatabaseService) {}

  /**
   * Normalisasi array alt_keys sesuai aturan D-64:
   * Menghapus string kosong/whitespace, men-trim setiap elemen, dan menduplikasi secara case-insensitive.
   */
  normalizeAltKeys(keys?: string[]): string[] {
    if (!keys || !Array.isArray(keys)) return [];
    const seen = new Set<string>();
    const result: string[] = [];

    for (const raw of keys) {
      if (typeof raw !== 'string') continue;
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const lower = trimmed.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        result.push(trimmed);
      }
    }
    return result;
  }

  // ============================================================================
  // 1. QUERY BANK SOAL
  // ============================================================================
  async getQuestions(query: {
    subject_id?: string;
    question_type?: string;
    search?: string;
    include_inactive?: boolean;
  }) {
    const conditions: string[] = ['1=1'];
    const values: any[] = [];
    let idx = 1;

    if (!query.include_inactive) {
      conditions.push(`q.is_active = TRUE`);
    }

    if (query.subject_id) {
      conditions.push(`q.subject_id = $${idx++}`);
      values.push(query.subject_id);
    }

    if (query.question_type) {
      conditions.push(`q.question_type = $${idx++}`);
      values.push(query.question_type);
    }

    if (query.search && query.search.trim().length > 0) {
      conditions.push(`(q.content ILIKE $${idx} OR q.answer_key ILIKE $${idx})`);
      values.push(`%${query.search.trim()}%`);
      idx++;
    }

    const sql = `
      SELECT q.id, q.subject_id, q.question_type, q.content, q.weight,
             q.answer_key, q.alt_keys, q.attachment_ref, q.attachment_sha256,
             q.attachment_size_bytes, q.created_by, q.is_active,
             q.created_at, q.updated_at,
             s.name AS subject_name,
             u.full_name AS creator_name
      FROM questions q
      JOIN subjects s ON s.id = q.subject_id
      JOIN users u ON u.id = q.created_by
      WHERE ${conditions.join(' AND ')}
      ORDER BY q.created_at DESC
    `;

    const { rows } = await this.db.query(sql, values);
    return rows;
  }

  async getQuestionById(id: string) {
    const { rows } = await this.db.query(
      `SELECT q.id, q.subject_id, q.question_type, q.content, q.weight,
              q.answer_key, q.alt_keys, q.attachment_ref, q.attachment_sha256,
              q.attachment_size_bytes, q.created_by, q.is_active,
              q.created_at, q.updated_at,
              s.name AS subject_name,
              u.full_name AS creator_name
       FROM questions q
       JOIN subjects s ON s.id = q.subject_id
       JOIN users u ON u.id = q.created_by
       WHERE q.id = $1`,
      [id],
    );

    if (rows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Soal tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const question = rows[0];

    const { rows: options } = await this.db.query(
      `SELECT id, option_label, content, is_correct, display_order
       FROM question_options
       WHERE question_id = $1
       ORDER BY display_order ASC, option_label ASC`,
      [id],
    );

    return {
      ...question,
      options,
    };
  }

  // ============================================================================
  // 2. PEMBUATAN BUTIR SOAL (D-64)
  // ============================================================================
  async createQuestion(dto: CreateQuestionDto, userId: string) {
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

    const weight = dto.weight !== undefined ? dto.weight : 1.0;
    const answerKey = dto.answer_key ? dto.answer_key.trim() : null;

    // Normalisasi alt_keys (D-64)
    let altKeys: string[] = [];
    if (dto.question_type === 'SHORT_ANSWER') {
      altKeys = this.normalizeAltKeys(dto.alt_keys);
    }

    const pool = this.db.getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const { rows } = await client.query(
        `INSERT INTO questions (
           subject_id, question_type, content, weight,
           answer_key, alt_keys, attachment_ref, created_by
         )
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8)
         RETURNING id, subject_id, question_type, content, weight,
                   answer_key, alt_keys, attachment_ref, created_by,
                   is_active, created_at, updated_at`,
        [
          dto.subject_id,
          dto.question_type,
          dto.content.trim(),
          weight,
          answerKey,
          JSON.stringify(altKeys),
          dto.attachment_ref ? dto.attachment_ref.trim() : null,
          userId,
        ],
      );

      const createdQuestion = rows[0];
      const insertedOptions = [];

      if (dto.options && dto.options.length > 0) {
        for (let i = 0; i < dto.options.length; i++) {
          const opt = dto.options[i];
          const displayOrder = opt.display_order !== undefined ? opt.display_order : i + 1;
          const isCorrect = opt.is_correct !== undefined ? opt.is_correct : false;

          const optRes = await client.query(
            `INSERT INTO question_options (question_id, option_label, content, is_correct, display_order)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, option_label, content, is_correct, display_order`,
            [
              createdQuestion.id,
              opt.option_label.trim(),
              opt.content.trim(),
              isCorrect,
              displayOrder,
            ],
          );
          insertedOptions.push(optRes.rows[0]);
        }
      }

      await client.query('COMMIT');

      return {
        ...createdQuestion,
        options: insertedOptions,
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ============================================================================
  // 3. PEMBARUAN BUTIR SOAL
  // ============================================================================
  async updateQuestion(id: string, dto: UpdateQuestionDto) {
    const { rows: existing } = await this.db.query(
      `SELECT id, question_type, content, weight, answer_key, alt_keys, attachment_ref, is_active
       FROM questions WHERE id = $1`,
      [id],
    );

    if (existing.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Soal tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const currentQuestion = existing[0];
    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (dto.content !== undefined) {
      fields.push(`content = $${idx++}`);
      values.push(dto.content.trim());
    }

    if (dto.weight !== undefined) {
      fields.push(`weight = $${idx++}`);
      values.push(dto.weight);
    }

    if (dto.answer_key !== undefined) {
      fields.push(`answer_key = $${idx++}`);
      values.push(dto.answer_key ? dto.answer_key.trim() : null);
    }

    if (dto.alt_keys !== undefined) {
      let normalizedAlt: string[] = [];
      if (currentQuestion.question_type === 'SHORT_ANSWER') {
        normalizedAlt = this.normalizeAltKeys(dto.alt_keys);
      }
      fields.push(`alt_keys = $${idx++}::jsonb`);
      values.push(JSON.stringify(normalizedAlt));
    }

    if (dto.attachment_ref !== undefined) {
      fields.push(`attachment_ref = $${idx++}`);
      values.push(dto.attachment_ref ? dto.attachment_ref.trim() : null);
    }

    if (dto.is_active !== undefined) {
      fields.push(`is_active = $${idx++}`);
      values.push(dto.is_active);
    }

    const pool = this.db.getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      let updatedQuestion = currentQuestion;

      if (fields.length > 0) {
        fields.push(`updated_at = NOW()`);
        values.push(id);

        const updateSql = `
          UPDATE questions
          SET ${fields.join(', ')}
          WHERE id = $${idx}
          RETURNING id, subject_id, question_type, content, weight,
                    answer_key, alt_keys, attachment_ref, created_by,
                    is_active, created_at, updated_at
        `;

        const res = await client.query(updateSql, values);
        updatedQuestion = res.rows[0];
      }

      if (dto.options !== undefined) {
        await client.query(`DELETE FROM question_options WHERE question_id = $1`, [id]);
        const insertedOptions = [];

        for (let i = 0; i < dto.options.length; i++) {
          const opt = dto.options[i];
          const displayOrder = opt.display_order !== undefined ? opt.display_order : i + 1;
          const isCorrect = opt.is_correct !== undefined ? opt.is_correct : false;

          const optRes = await client.query(
            `INSERT INTO question_options (question_id, option_label, content, is_correct, display_order)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, option_label, content, is_correct, display_order`,
            [id, opt.option_label.trim(), opt.content.trim(), isCorrect, displayOrder],
          );
          insertedOptions.push(optRes.rows[0]);
        }
        updatedQuestion.options = insertedOptions;
      }

      await client.query('COMMIT');
      return updatedQuestion;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // ============================================================================
  // 4. PENGHAPUSAN SOAL (SOFT VS HARD DELETE)
  // ============================================================================
  async deleteQuestion(id: string) {
    const { rows: existing } = await this.db.query(
      `SELECT id, is_active FROM questions WHERE id = $1`,
      [id],
    );

    if (existing.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: 'Soal tidak ditemukan.',
        error: 'Not Found',
      });
    }

    const { rows: examCount } = await this.db.query(
      `SELECT COUNT(*)::int AS count FROM exam_questions WHERE question_id = $1`,
      [id],
    );

    if (examCount[0].count > 0) {
      // Terdaftar di ujian -> Soft delete
      await this.db.query(
        `UPDATE questions SET is_active = FALSE, updated_at = NOW() WHERE id = $1`,
        [id],
      );

      return {
        success: true,
        action: 'DEACTIVATED',
        message: 'Soal dinonaktifkan karena telah terdaftar dalam wadah ujian.',
      };
    }

    // Belum pernah ditautkan -> Hard delete
    await this.db.query(`DELETE FROM questions WHERE id = $1`, [id]);

    return {
      success: true,
      action: 'DELETED',
      message: 'Soal berhasil dihapus permanen dari bank soal.',
    };
  }
}
