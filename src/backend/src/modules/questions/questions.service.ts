import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QueryQuestionDto } from './dto/query-question.dto';

@Injectable()
export class QuestionsService {
  private readonly logger = new Logger(QuestionsService.name);

  constructor(private readonly databaseService: DatabaseService) {}

  /**
   * Normalisasi tipe soal antara kode tampilan frontend (pg, bs, js, es) 
   * dan enum kanonis database PostgreSQL (D-64)
   */
  normalizeQuestionType(rawType: string): string {
    const t = (rawType || '').trim().toLowerCase();
    switch (t) {
      case 'pg':
      case 'multiple_choice':
      case 'multiplechoice':
        return 'MULTIPLE_CHOICE';
      case 'bs':
      case 'true_false':
      case 'truefalse':
        return 'TRUE_FALSE';
      case 'js':
      case 'short_answer':
      case 'shortanswer':
        return 'SHORT_ANSWER';
      case 'es':
      case 'essay':
        return 'ESSAY';
      default:
        throw new BadRequestException(
          `Tipe soal '${rawType}' tidak valid. Pilihan yang sah: MULTIPLE_CHOICE (pg), TRUE_FALSE (bs), SHORT_ANSWER (js), ESSAY (es) (D-64).`,
        );
    }
  }

  /**
   * Resolusi subjectId dari UUID maupun nama mata pelajaran baku
   */
  async resolveSubjectId(identifier: string): Promise<string> {
    if (!identifier) {
      throw new BadRequestException('Mata pelajaran (subjectId) tidak boleh kosong.');
    }
    const clean = identifier.trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);

    if (isUuid) {
      const check = await this.databaseService.query('SELECT id FROM subjects WHERE id = $1', [clean]);
      if (check.rows.length === 0) {
        throw new NotFoundException(`Mata pelajaran dengan ID '${clean}' tidak ditemukan.`);
      }
      return clean;
    }

    const nameCheck = await this.databaseService.query(
      'SELECT id FROM subjects WHERE LOWER(name) = LOWER($1)',
      [clean],
    );

    if (nameCheck.rows.length > 0) {
      return nameCheck.rows[0].id;
    }

    // Buat otomatis jika nama mapel baku belum ada di database
    const createSub = await this.databaseService.query(
      'INSERT INTO subjects (name, is_active) VALUES ($1, TRUE) ON CONFLICT (name) DO UPDATE SET is_active = TRUE RETURNING id',
      [clean],
    );
    return createSub.rows[0].id;
  }

  /**
   * Pembuatan Butir Soal Baru (D-64, D-72)
   */
  async createQuestion(dto: CreateQuestionDto, actorId: string, ip: string) {
    const cleanContent = (dto.content || dto.text || '').trim();
    if (!cleanContent) {
      throw new BadRequestException('Konten pertanyaan butir soal wajib diisi.');
    }

    const rawType = dto.questionType || dto.type;
    if (!rawType) {
      throw new BadRequestException('Tipe soal (questionType / type) wajib diisi.');
    }
    const canonicalType = this.normalizeQuestionType(rawType);

    const rawSub = dto.subjectId || dto.subject;
    if (!rawSub) {
      throw new BadRequestException('Mata pelajaran (subjectId / subject) wajib diisi.');
    }
    const subjectId = await this.resolveSubjectId(rawSub);
    const weight = Number(dto.weight !== undefined ? dto.weight : (dto.points !== undefined ? dto.points : 1.0));

    let answerKey: string | null = null;
    let altKeys: string[] = [];
    const formattedOptions: Array<{
      label: string;
      content: string;
      imageUrl?: string | null;
      imageWidthPct?: number;
      imageAlign?: string;
      isCorrect: boolean;
      displayOrder: number;
    }> = [];

    // ========================================================================
    // FORMATTING LOGIC BERDASARKAN 4 TIPE SOAL (D-64)
    // ========================================================================
    if (canonicalType === 'MULTIPLE_CHOICE') {
      const rawOptions = (dto.options || []).filter((opt: any) => {
        if (typeof opt === 'string') return opt.trim().length > 0;
        if (typeof opt === 'object' && opt) {
          const hasText = (opt.content || opt.text || '').trim().length > 0;
          const hasImg = Boolean(opt.imageUrl && opt.imageUrl.trim().length > 0);
          return hasText || hasImg;
        }
        return false;
      });

      if (rawOptions.length < 2) {
        throw new BadRequestException('Soal Pilihan Ganda minimal memiliki 2 opsi jawaban.');
      }

      const defaultLabels = ['A', 'B', 'C', 'D', 'E'];
      let correctCount = 0;

      rawOptions.forEach((opt: any, idx: number) => {
        const label = (typeof opt === 'object' && opt.label ? opt.label : defaultLabels[idx] || `OPT${idx + 1}`).toUpperCase();
        const text = typeof opt === 'object' ? (opt.content || opt.text || '') : String(opt);
        const imageUrl = typeof opt === 'object' ? (opt.imageUrl || null) : null;
        const imageWidthPct = typeof opt === 'object' && opt.imageWidthPct ? Number(opt.imageWidthPct) : 100;
        const imageAlign = typeof opt === 'object' && opt.imageAlign ? opt.imageAlign : 'center';
        
        let isCorrect = false;
        if (typeof opt === 'object' && opt.isCorrect !== undefined) {
          isCorrect = Boolean(opt.isCorrect);
        } else if (dto.correctOptionIndex !== undefined) {
          isCorrect = dto.correctOptionIndex === idx;
        } else if (dto.answerKey) {
          isCorrect = dto.answerKey.trim().toUpperCase() === label;
        }

        if (isCorrect) {
          correctCount++;
          answerKey = label;
        }

        formattedOptions.push({
          label,
          content: text.trim(),
          imageUrl,
          imageWidthPct,
          imageAlign,
          isCorrect,
          displayOrder: idx + 1,
        });
      });

      if (correctCount === 0) {
        // Default opsi pertama benar jika tidak ditentukan
        formattedOptions[0].isCorrect = true;
        answerKey = formattedOptions[0].label;
      }
    } else if (canonicalType === 'TRUE_FALSE') {
      let isTrueCorrect = true;
      if (dto.correctBool !== undefined) {
        isTrueCorrect = Boolean(dto.correctBool);
      } else if (dto.answerKey) {
        const ak = dto.answerKey.trim().toUpperCase();
        isTrueCorrect = ak === 'TRUE' || ak === 'BENAR' || ak === 'A';
      }

      answerKey = isTrueCorrect ? 'TRUE' : 'FALSE';

      formattedOptions.push(
        { label: 'A', content: 'Benar', imageUrl: null, imageWidthPct: 100, imageAlign: 'center', isCorrect: isTrueCorrect, displayOrder: 1 },
        { label: 'B', content: 'Salah', imageUrl: null, imageWidthPct: 100, imageAlign: 'center', isCorrect: !isTrueCorrect, displayOrder: 2 },
      );
    } else if (canonicalType === 'SHORT_ANSWER') {
      // D-64 Multi-Key Normalisasi Deterministik
      const allKeys: string[] = [];
      if (dto.keys && Array.isArray(dto.keys)) {
        dto.keys.forEach((k) => {
          if (k && k.trim()) allKeys.push(k.trim());
        });
      } else {
        if (dto.answerKey && dto.answerKey.trim()) {
          allKeys.push(dto.answerKey.trim());
        }
        if (dto.altKeys && Array.isArray(dto.altKeys)) {
          dto.altKeys.forEach((k) => {
            if (k && k.trim()) allKeys.push(k.trim());
          });
        }
      }

      if (allKeys.length === 0) {
        throw new BadRequestException('Soal Jawaban Singkat wajib memiliki minimal 1 kunci jawaban yang sah (D-64).');
      }

      answerKey = allKeys[0];
      altKeys = allKeys.slice(1);
    } else if (canonicalType === 'ESSAY') {
      // Esai dinilai manual oleh Guru; tanpa kunci otomatis
      answerKey = null;
      altKeys = dto.rubric && dto.rubric.trim() ? [dto.rubric.trim()] : [];
    }

    // ========================================================================
    // TRANSAKSI BASIS DATA (POSTGRESQL 16)
    // ========================================================================
    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');

      const attachmentWidthPct = dto.attachmentWidthPct ? Number(dto.attachmentWidthPct) : 100;
      const attachmentAlign = dto.attachmentAlign || 'center';

      const qRes = await client.query(
        `INSERT INTO questions (
           subject_id, question_type, content, weight, 
           answer_key, alt_keys, attachment_ref, attachment_size_bytes,
           attachment_width_pct, attachment_align, created_by
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING *`,
        [
          subjectId,
          canonicalType,
          cleanContent,
          weight,
          answerKey,
          JSON.stringify(altKeys),
          dto.attachmentRef || null,
          dto.attachmentSizeBytes || null,
          attachmentWidthPct,
          attachmentAlign,
          actorId,
        ],
      );

      const createdQuestion = qRes.rows[0];

      // Simpan opsi jika ada (PG / BS)
      const savedOptions: any[] = [];
      for (const opt of formattedOptions) {
        const optRes = await client.query(
          `INSERT INTO question_options (
             question_id, option_label, content, is_correct, display_order,
             image_url, image_width_pct, image_align
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING id, option_label AS "label", content, is_correct AS "isCorrect", display_order AS "displayOrder",
             image_url AS "imageUrl", image_width_pct AS "imageWidthPct", image_align AS "imageAlign"`,
          [
            createdQuestion.id,
            opt.label,
            opt.content,
            opt.isCorrect,
            opt.displayOrder,
            opt.imageUrl || null,
            opt.imageWidthPct || 100,
            opt.imageAlign || 'center',
          ],
        );
        savedOptions.push(optRes.rows[0]);
      }

      await client.query('COMMIT');

      // Jejak Audit Forensik (D-59)
      await this.logAudit(actorId, 'QUESTION_CREATED', 'questions', createdQuestion.id, null, {
        subjectId,
        questionType: canonicalType,
        weight,
        attachmentRef: dto.attachmentRef,
      }, ip);

      return this.formatQuestionResponse(createdQuestion, savedOptions, 0);
    } catch (err: any) {
      await client.query('ROLLBACK');
      throw new BadRequestException(`Gagal menyimpan butir soal: ${err.message}`);
    } finally {
      client.release();
    }
  }

  /**
   * Menampilkan daftar butir soal dengan penyaringan (Filter & Pagination)
   */
  async getQuestions(query: QueryQuestionDto) {
    const conditions: string[] = [];
    const values: any[] = [];
    let idx = 1;

    const subFilter = (query.subjectId || query.subject || '').trim();
    if (subFilter && subFilter.toLowerCase() !== 'semua') {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(subFilter);
      if (isUuid) {
        conditions.push(`q.subject_id = $${idx++}`);
        values.push(subFilter);
      } else {
        conditions.push(`LOWER(s.name) = LOWER($${idx++})`);
        values.push(subFilter);
      }
    }

    const typeFilter = (query.questionType || query.type || '').trim();
    if (typeFilter && typeFilter.toLowerCase() !== 'semua') {
      try {
        const canonical = this.normalizeQuestionType(typeFilter);
        conditions.push(`q.question_type = $${idx++}`);
        values.push(canonical);
      } catch {
        // Jika format tipe tidak dikenal, biarkan pencarian kosong
      }
    }

    if (query.search && query.search.trim()) {
      conditions.push(`(LOWER(q.content) LIKE $${idx} OR LOWER(s.name) LIKE $${idx})`);
      values.push(`%${query.search.trim().toLowerCase()}%`);
      idx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const page = Math.max(Number(query.page || 1), 1);
    const limit = Math.max(Number(query.limit || 50), 1);
    const offset = (page - 1) * limit;

    const listQuery = `
      SELECT 
        q.*,
        s.name AS subject_name,
        u.full_name AS creator_name,
        COALESCE(
          (SELECT COUNT(DISTINCT eq.exam_id) FROM exam_questions eq WHERE eq.question_id = q.id), 
          0
        )::int AS used_in_exams_count
      FROM questions q
      JOIN subjects s ON s.id = q.subject_id
      JOIN users u ON u.id = q.created_by
      ${whereClause}
      ORDER BY q.created_at DESC
      LIMIT $${idx++} OFFSET $${idx++}
    `;

    values.push(limit, offset);
    const res = await this.databaseService.query(listQuery, values);

    // Ambil opsi secara kolektif untuk seluruh soal yang ditemukan
    const questionIds = res.rows.map((r) => r.id);
    let optionsByQuestion: Record<string, any[]> = {};

    if (questionIds.length > 0) {
      const optRes = await this.databaseService.query(
        `SELECT id, question_id, option_label AS "label", content, is_correct AS "isCorrect", display_order AS "displayOrder",
                image_url AS "imageUrl", image_width_pct AS "imageWidthPct", image_align AS "imageAlign"
         FROM question_options
         WHERE question_id = ANY($1::uuid[])
         ORDER BY display_order ASC`,
        [questionIds],
      );

      optionsByQuestion = optRes.rows.reduce((acc, opt) => {
        if (!acc[opt.question_id]) acc[opt.question_id] = [];
        acc[opt.question_id].push(opt);
        return acc;
      }, {} as Record<string, any[]>);
    }

    return res.rows.map((q) =>
      this.formatQuestionResponse(q, optionsByQuestion[q.id] || [], q.used_in_exams_count),
    );
  }

  /**
   * Detail satu butir soal beserta seluruh opsinya
   */
  async getQuestionById(id: string) {
    const qRes = await this.databaseService.query(
      `SELECT 
         q.*,
         s.name AS subject_name,
         u.full_name AS creator_name,
         COALESCE(
           (SELECT COUNT(DISTINCT eq.exam_id) FROM exam_questions eq WHERE eq.question_id = q.id), 
           0
         )::int AS used_in_exams_count
       FROM questions q
       JOIN subjects s ON s.id = q.subject_id
       JOIN users u ON u.id = q.created_by
       WHERE q.id = $1`,
      [id],
    );

    if (qRes.rows.length === 0) {
      throw new NotFoundException('Butir soal tidak ditemukan.');
    }

    const q = qRes.rows[0];
    const optRes = await this.databaseService.query(
      `SELECT id, option_label AS "label", content, is_correct AS "isCorrect", display_order AS "displayOrder",
              image_url AS "imageUrl", image_width_pct AS "imageWidthPct", image_align AS "imageAlign"
       FROM question_options
       WHERE question_id = $1
       ORDER BY display_order ASC`,
      [id],
    );

    return this.formatQuestionResponse(q, optRes.rows, q.used_in_exams_count);
  }

  /**
   * Pembaruan butir soal (Update Question)
   */
  async updateQuestion(id: string, dto: UpdateQuestionDto, actorId: string, ip: string) {
    const existing = await this.getQuestionById(id);
    const client = await this.databaseService.getClient();

    try {
      await client.query('BEGIN');

      const updates: string[] = ['updated_at = NOW()'];
      const values: any[] = [];
      let idx = 1;

      if (dto.content || dto.text) {
        updates.push(`content = $${idx++}`);
        values.push((dto.content || dto.text)!.trim());
      }

      if (dto.weight !== undefined || dto.points !== undefined) {
        updates.push(`weight = $${idx++}`);
        values.push(Number(dto.weight || dto.points));
      }

      if (dto.subjectId || dto.subject) {
        const subId = await this.resolveSubjectId((dto.subjectId || dto.subject)!);
        updates.push(`subject_id = $${idx++}`);
        values.push(subId);
      }

      if (dto.attachmentRef !== undefined) {
        updates.push(`attachment_ref = $${idx++}`);
        values.push(dto.attachmentRef);
      }

      if (dto.attachmentWidthPct !== undefined) {
        updates.push(`attachment_width_pct = $${idx++}`);
        values.push(Number(dto.attachmentWidthPct));
      }

      if (dto.attachmentAlign !== undefined) {
        updates.push(`attachment_align = $${idx++}`);
        values.push(dto.attachmentAlign);
      }

      if (dto.answerKey !== undefined) {
        updates.push(`answer_key = $${idx++}`);
        values.push(dto.answerKey);
      }

      if (dto.altKeys !== undefined || dto.keys !== undefined) {
        const keysArr = dto.keys ? dto.keys.slice(1) : (dto.altKeys || []);
        updates.push(`alt_keys = $${idx++}`);
        values.push(JSON.stringify(keysArr));
      }

      if (dto.rubric !== undefined) {
        updates.push(`alt_keys = $${idx++}`);
        values.push(JSON.stringify(dto.rubric && dto.rubric.trim() ? [dto.rubric.trim()] : []));
      }

      values.push(id);
      await client.query(`UPDATE questions SET ${updates.join(', ')} WHERE id = $${idx}`, values);

      // Pembaruan opsi jika ada
      if (dto.options && Array.isArray(dto.options)) {
        await client.query('DELETE FROM question_options WHERE question_id = $1', [id]);
        const defaultLabels = ['A', 'B', 'C', 'D', 'E'];

        for (let i = 0; i < dto.options.length; i++) {
          const opt = dto.options[i];
          const label = (typeof opt === 'object' && opt.label ? opt.label : defaultLabels[i] || `OPT${i + 1}`).toUpperCase();
          const text = typeof opt === 'object' ? (opt.content || opt.text || '') : String(opt);
          
          let isCorrect = false;
          if (typeof opt === 'object' && opt.isCorrect !== undefined) {
            isCorrect = Boolean(opt.isCorrect);
          } else if (dto.correctOptionIndex !== undefined) {
            isCorrect = dto.correctOptionIndex === i;
          }

          const imageUrl = typeof opt === 'object' ? (opt.imageUrl || null) : null;
          const imageWidthPct = typeof opt === 'object' && opt.imageWidthPct ? Number(opt.imageWidthPct) : 100;
          const imageAlign = typeof opt === 'object' && opt.imageAlign ? opt.imageAlign : 'center';

          await client.query(
            `INSERT INTO question_options (
               question_id, option_label, content, is_correct, display_order,
               image_url, image_width_pct, image_align
             ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [id, label, text.trim(), isCorrect, i + 1, imageUrl, imageWidthPct, imageAlign],
          );
        }
      }

      await client.query('COMMIT');
      await this.logAudit(actorId, 'QUESTION_UPDATED', 'questions', id, existing, dto, ip);

      return this.getQuestionById(id);
    } catch (err: any) {
      await client.query('ROLLBACK');
      throw new BadRequestException(`Gagal memperbarui butir soal: ${err.message}`);
    } finally {
      client.release();
    }
  }

  /**
   * Penghapusan butir soal dengan proteksi integritas akademik
   */
  async deleteQuestion(id: string, actorId: string, ip: string) {
    const existing = await this.getQuestionById(id);

    // Cek apakah sudah digunakan pada paket ujian
    const examCheck = await this.databaseService.query(
      'SELECT 1 FROM exam_questions WHERE question_id = $1 LIMIT 1',
      [id],
    );

    if (examCheck.rows.length > 0) {
      throw new ConflictException(
        'Butir soal ini tidak dapat dihapus karena telah terikat pada paket ujian akademik sekolah.',
      );
    }

    await this.databaseService.query('DELETE FROM questions WHERE id = $1', [id]);
    await this.logAudit(actorId, 'QUESTION_DELETED', 'questions', id, existing, null, ip);

    return {
      id,
      message: 'Butir soal berhasil dihapus dari bank soal.',
    };
  }

  /**
   * Helper pemetaan respon seragam untuk kompatibilitas ganda 
   * (Frontend Stage 4 'QuestionItem' & Backend DDL)
   */
  private formatQuestionResponse(q: any, options: any[], usedInExamsCount: number) {
    let frontendType: 'pg' | 'bs' | 'js' | 'es' = 'pg';
    switch (q.question_type) {
      case 'MULTIPLE_CHOICE':
        frontendType = 'pg';
        break;
      case 'TRUE_FALSE':
        frontendType = 'bs';
        break;
      case 'SHORT_ANSWER':
        frontendType = 'js';
        break;
      case 'ESSAY':
        frontendType = 'es';
        break;
    }

    const altKeys = Array.isArray(q.alt_keys) ? q.alt_keys : [];
    const keys = q.answer_key ? [q.answer_key, ...altKeys] : altKeys;
    const isEssay = q.question_type === 'ESSAY';

    return {
      id: q.id,
      // Kompatibilitas frontend Stage 4
      type: frontendType,
      subject: q.subject_name || q.subject_id,
      text: q.content,
      points: Number(q.weight),
      required: true,
      attachmentRef: q.attachment_ref,
      attachmentWidthPct:
        q.attachment_width_pct !== undefined && q.attachment_width_pct !== null
          ? Number(q.attachment_width_pct)
          : 100,
      attachmentAlign: q.attachment_align || 'center',
      options: options.map((o) => o.content),
      optionsDetail: options,
      correctOptionIndex: options.findIndex((o) => o.isCorrect),
      correctBool: q.question_type === 'TRUE_FALSE' ? q.answer_key === 'TRUE' : undefined,
      keys: isEssay ? [] : keys,
      rubric: isEssay && altKeys.length > 0 ? altKeys[0] : undefined,
      usedInExamsCount: Number(usedInExamsCount || 0),
      createdAt: q.created_at,
      updatedAt: q.updated_at,

      // Spesifikasi Kanonis Dokumen 11
      subjectId: q.subject_id,
      questionType: q.question_type,
      content: q.content,
      weight: Number(q.weight),
      answerKey: q.answer_key,
      altKeys,
    };
  }

  private async logAudit(
    actorId: string | null,
    action: string,
    entityType: string,
    entityId: string | null,
    before: any,
    after: any,
    ip: string,
  ) {
    try {
      await this.databaseService.query(
        `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, payload_before, payload_after, ip_address)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          actorId,
          action,
          entityType,
          entityId,
          before ? JSON.stringify(before) : null,
          after ? JSON.stringify(after) : null,
          ip || '127.0.0.1',
        ],
      );
    } catch (err: any) {
      this.logger.error(`Gagal mencatat audit log butir soal: ${err.message}`);
    }
  }
}
