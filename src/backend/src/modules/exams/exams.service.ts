import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  InternalServerErrorException,
  UnprocessableEntityException,
  Logger,
} from '@nestjs/common';
import { createHash, randomUUID } from 'crypto';
import { DatabaseService } from '../../database/database.service';
import { ScoringEngineService } from './scoring-engine.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { QueryExamDto } from './dto/query-exam.dto';
import { AddExamQuestionDto } from './dto/add-exam-question.dto';
import { UpdateClassAccessDto } from './dto/update-class-access.dto';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { ReportSecurityEventDto } from './dto/report-security-event.dto';
import { AutosaveBatchDto, AutosaveAnswerItemDto, GENERIC_UUID_PATTERN } from './dto/autosave-batch.dto';

@Injectable()
export class ExamsService {
  private readonly logger = new Logger(ExamsService.name);

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly scoringEngine: ScoringEngineService,
  ) {}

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

    const createSub = await this.databaseService.query(
      'INSERT INTO subjects (name, is_active) VALUES ($1, TRUE) ON CONFLICT (name) DO UPDATE SET is_active = TRUE RETURNING id',
      [clean],
    );
    return createSub.rows[0].id;
  }

  /**
   * Resolusi ID rombel kelas dari UUID maupun kode rombel (misal '4A', '4B')
   */
  async resolveClassId(identifier: string): Promise<{ id: string; name: string }> {
    if (!identifier) {
      throw new BadRequestException('Identitas kelas tidak boleh kosong.');
    }
    const clean = identifier.trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);

    if (isUuid) {
      const check = await this.databaseService.query('SELECT id, name FROM class_groups WHERE id = $1', [clean]);
      if (check.rows.length === 0) {
        throw new NotFoundException(`Rombel kelas dengan ID '${clean}' tidak ditemukan.`);
      }
      return { id: check.rows[0].id, name: check.rows[0].name };
    }

    const checkName = await this.databaseService.query(
      'SELECT id, name FROM class_groups WHERE LOWER(name) = LOWER($1)',
      [clean],
    );
    if (checkName.rows.length === 0) {
      throw new NotFoundException(`Rombel kelas '${clean}' tidak ditemukan pada master data.`);
    }
    return { id: checkName.rows[0].id, name: checkName.rows[0].name };
  }

  /**
   * Membuat paket ujian baru (DRAFT)
   */
  async createExam(dto: CreateExamDto, actorId: string, ip: string) {
    const rawSub = dto.subjectId || dto.subject;
    if (!rawSub) {
      throw new BadRequestException('Mata pelajaran wajib ditentukan.');
    }
    const subjectId = await this.resolveSubjectId(rawSub);
    const title = (dto.title || '').trim();
    if (!title) {
      throw new BadRequestException('Judul paket ujian wajib diisi.');
    }

    const durationMinutes = Number(dto.durationMinutes || 60);
    const lateToleranceMinutes = Number(dto.lateToleranceMinutes !== undefined ? dto.lateToleranceMinutes : 15);
    const settings = dto.settings || { shuffleQ: false, shuffleOpt: false };

    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');

      const examRes = await client.query(
        `INSERT INTO exams (
           title, subject_id, created_by, duration_minutes, late_tolerance_minutes, settings, status
         ) VALUES ($1, $2, $3, $4, $5, $6, 'DRAFT')
         RETURNING *`,
        [title, subjectId, actorId, durationMinutes, lateToleranceMinutes, JSON.stringify(settings)],
      );

      const createdExam = examRes.rows[0];

      // Tautkan rombel kelas target jika ada
      if (dto.classes && Array.isArray(dto.classes) && dto.classes.length > 0) {
        for (const cls of dto.classes) {
          const resolved = await this.resolveClassId(cls);
          await client.query(
            `INSERT INTO exam_class_accesses (exam_id, class_group_id, access_status)
             VALUES ($1, $2, 'NOT_OPEN')
             ON CONFLICT (exam_id, class_group_id) DO NOTHING`,
            [createdExam.id, resolved.id],
          );
        }
      }

      // Tautkan butir soal awal jika ada
      if (dto.questionIds && Array.isArray(dto.questionIds) && dto.questionIds.length > 0) {
        for (let i = 0; i < dto.questionIds.length; i++) {
          const qId = dto.questionIds[i];
          const qRes = await client.query('SELECT * FROM questions WHERE id = $1', [qId]);
          if (qRes.rows.length > 0) {
            const q = qRes.rows[0];
            const optRes = await client.query(
              'SELECT option_label AS "label", content, is_correct AS "isCorrect" FROM question_options WHERE question_id = $1 ORDER BY display_order ASC',
              [qId],
            );
            const snapshot = {
              id: q.id,
              question_type: q.question_type,
              content: q.content,
              weight: Number(q.weight),
              answer_key: q.answer_key,
              alt_keys: q.alt_keys || [],
              attachment_ref: q.attachment_ref,
              options: optRes.rows,
            };

            await client.query(
              `INSERT INTO exam_questions (exam_id, question_id, display_order, weight_override, question_snapshot)
               VALUES ($1, $2, $3, NULL, $4)
               ON CONFLICT (exam_id, question_id) DO NOTHING`,
              [createdExam.id, qId, i + 1, JSON.stringify(snapshot)],
            );
          }
        }
      }

      await client.query('COMMIT');

      await this.logAudit(actorId, 'EXAM_CREATED', 'exams', createdExam.id, null, {
        title,
        subjectId,
        durationMinutes,
        lateToleranceMinutes,
      }, ip);

      return this.getExamById(createdExam.id);
    } catch (err: any) {
      await client.query('ROLLBACK');
      throw new BadRequestException(`Gagal membuat paket ujian: ${err.message}`);
    } finally {
      client.release();
    }
  }

  /**
   * Menampilkan daftar paket ujian dengan filter & pagination.
   * Bila dipanggil oleh role STUDENT, menyertakan hasil evaluasi akses 4-variabel (D-46, D-69, D-42, D-12).
   */
  async getExams(
    query: QueryExamDto,
    actor?: { id?: string; role?: string; classGroupId?: string },
  ) {
    const conditions: string[] = ['e.is_archived = FALSE'];
    const values: any[] = [];
    let idx = 1;

    // Filter mapel
    const subFilter = (query.subjectId || query.subject || '').trim();
    if (subFilter && subFilter.toLowerCase() !== 'semua') {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(subFilter);
      if (isUuid) {
        conditions.push(`e.subject_id = $${idx++}`);
        values.push(subFilter);
      } else {
        conditions.push(`LOWER(s.name) = LOWER($${idx++})`);
        values.push(subFilter);
      }
    }

    // Filter status / prep
    const statusFilter = (query.status || query.prep || '').trim().toUpperCase();
    if (statusFilter && statusFilter !== 'SEMUA') {
      if (statusFilter === 'READY') {
        conditions.push(`e.status IN ('PUBLISHED', 'ACTIVE')`);
      } else if (statusFilter === 'DRAFT') {
        conditions.push(`e.status = 'DRAFT'`);
      } else if (['DRAFT', 'PUBLISHED', 'ACTIVE', 'CLOSED'].includes(statusFilter)) {
        conditions.push(`e.status = $${idx++}`);
        values.push(statusFilter);
      }
    }

    // Siswa tidak pernah melihat draf ujian yang belum dipublikasikan
    if (actor?.role === 'STUDENT') {
      conditions.push(`e.status != 'DRAFT'`);
    }

    // Filter pencarian judul atau nama mapel
    if (query.search && query.search.trim()) {
      conditions.push(`(LOWER(e.title) LIKE $${idx} OR LOWER(s.name) LIKE $${idx})`);
      values.push(`%${query.search.trim().toLowerCase()}%`);
      idx++;
    }

    // Filter rombel kelas
    const classFilter = (query.classId || query.className || '').trim();
    if (classFilter && classFilter.toLowerCase() !== 'semua') {
      conditions.push(
        `EXISTS (
           SELECT 1 FROM exam_class_accesses eca 
           JOIN class_groups cg ON cg.id = eca.class_group_id 
           WHERE eca.exam_id = e.id AND (cg.id::text = $${idx} OR LOWER(cg.name) = LOWER($${idx}))
         )`,
      );
      values.push(classFilter);
      idx++;
    }

    const page = Math.max(Number(query.page || 1), 1);
    const limit = Math.max(Number(query.limit || 50), 1);
    const offset = (page - 1) * limit;

    const listQuery = `
      SELECT 
        e.*,
        s.name AS subject_name,
        u.full_name AS teacher_name,
        COALESCE((SELECT COUNT(*) FROM exam_questions eq WHERE eq.exam_id = e.id), 0)::int AS questions_count,
        COALESCE(
          (SELECT SUM(COALESCE(eq.weight_override, (eq.question_snapshot->>'weight')::decimal, 1.0)) 
           FROM exam_questions eq WHERE eq.exam_id = e.id), 
          0
        )::decimal AS total_points
      FROM exams e
      JOIN subjects s ON s.id = e.subject_id
      JOIN users u ON u.id = e.created_by
      WHERE ${conditions.join(' AND ')}
      ORDER BY e.created_at DESC
      LIMIT $${idx++} OFFSET $${idx++}
    `;

    values.push(limit, offset);
    const res = await this.databaseService.query(listQuery, values);

    // Ambil rombel dan akses untuk seluruh ujian yang terpilih
    const examIds = res.rows.map((r) => r.id);
    let classAccessMap: Record<string, any[]> = {};

    if (examIds.length > 0) {
      const accessRes = await this.databaseService.query(
        `SELECT 
           eca.exam_id,
           cg.id AS class_group_id,
           cg.name AS class_name,
           eca.access_status,
           eca.auto_open_at,
           eca.auto_close_at,
           eca.is_manual_override,
           eca.manual_override_status,
           eca.updated_at
         FROM exam_class_accesses eca
         JOIN class_groups cg ON cg.id = eca.class_group_id
         WHERE eca.exam_id = ANY($1::uuid[])
         ORDER BY cg.name ASC`,
        [examIds],
      );

      classAccessMap = accessRes.rows.reduce((acc, row) => {
        if (!acc[row.exam_id]) acc[row.exam_id] = [];
        acc[row.exam_id].push(row);
        return acc;
      }, {} as Record<string, any[]>);
    }

    const isStudentActor = actor?.role === 'STUDENT' && Boolean(actor?.id);
    let studentCtxMap: Record<string, any> = {};
    if (isStudentActor && examIds.length > 0) {
      const examsById = res.rows.reduce((acc, row) => {
        acc[row.id] = row;
        return acc;
      }, {} as Record<string, any>);
      studentCtxMap = await this.evaluateStudentExamsContext(
        actor!.id!,
        actor?.classGroupId,
        examIds,
        classAccessMap,
        examsById,
      );
    }

    return res.rows.map((exam) => {
      const base = this.formatExamResponse(
        exam,
        classAccessMap[exam.id] || [],
        [],
        isStudentActor,
      );
      if (isStudentActor && studentCtxMap[exam.id]) {
        return {
          ...base,
          ...studentCtxMap[exam.id],
        };
      }
      return base;
    });
  }

  /**
   * Detail satu paket ujian lengkap dengan butir soal snapshot dan accessMap.
   * Jika dipanggil oleh role STUDENT, wajib memvalidasi evaluasi 4-variabel (D-46, D-69, D-43, D-42, D-12)
   * dan menyensor seluruh atribut kunci jawaban (Baseline §5.11).
   */
  async getExamById(
    id: string,
    actor?: { id?: string; role?: string; classGroupId?: string },
  ) {
    const qRes = await this.databaseService.query(
      `SELECT 
         e.*,
         s.name AS subject_name,
         u.full_name AS teacher_name,
         COALESCE((SELECT COUNT(*) FROM exam_questions eq WHERE eq.exam_id = e.id), 0)::int AS questions_count,
         COALESCE(
           (SELECT SUM(COALESCE(eq.weight_override, (eq.question_snapshot->>'weight')::decimal, 1.0)) 
            FROM exam_questions eq WHERE eq.exam_id = e.id), 
           0
         )::decimal AS total_points
       FROM exams e
       JOIN subjects s ON s.id = e.subject_id
       JOIN users u ON u.id = e.created_by
       WHERE e.id = $1`,
      [id],
    );

    if (qRes.rows.length === 0) {
      throw new NotFoundException(`Paket ujian dengan ID '${id}' tidak ditemukan.`);
    }

    const exam = qRes.rows[0];
    const isStudentActor = actor?.role === 'STUDENT';

    // Ambil rombel dan akses
    const accessRes = await this.databaseService.query(
      `SELECT 
         eca.exam_id,
         cg.id AS class_group_id,
         cg.name AS class_name,
         eca.access_status,
         eca.auto_open_at,
         eca.auto_close_at,
         eca.is_manual_override,
         eca.manual_override_status,
         eca.updated_at
       FROM exam_class_accesses eca
       JOIN class_groups cg ON cg.id = eca.class_group_id
       WHERE eca.exam_id = $1
       ORDER BY cg.name ASC`,
      [id],
    );

    let studentCtx: any = null;

    if (isStudentActor) {
      if (exam.status === 'DRAFT' || Boolean(exam.is_archived)) {
        throw new ForbiddenException('Paket ujian ini belum tersedia untuk siswa.');
      }

      if (!actor?.id) {
        throw new ForbiddenException('Identitas siswa tidak ditemukan.');
      }

      const ctxMap = await this.evaluateStudentExamsContext(
        actor.id,
        actor.classGroupId,
        [id],
        { [id]: accessRes.rows },
        { [id]: exam },
      );
      studentCtx = ctxMap[id];

      if (!studentCtx?.canStudentStart) {
        switch (studentCtx?.studentAccessReason) {
          case 'ALREADY_SUBMITTED':
            throw new ForbiddenException(
              'Kamu sudah pernah mengirimkan ujian ini. Kalau kamu akan ikut ujian ulang (remedial), minta izin dulu kepada Bapak/Ibu Guru.',
            );
          case 'OPERATIONAL_SESSION_CLOSED':
            throw new ForbiddenException(
              'Hari ini ujian sudah ditutup. Sesi ujian sekolah sudah selesai untuk hari ini.',
            );
          case 'COMPLETED':
            throw new ForbiddenException('Ujian sudah selesai.');
          case 'ACCESS_CLOSED':
            throw new ForbiddenException('Akses ujian ditutup oleh sekolah.');
          default:
            throw new ForbiddenException('Ujian belum dimulai untuk kelasmu.');
        }
      }
    }

    // Ambil butir soal
    const questionsRes = await this.databaseService.query(
      `SELECT 
         eq.id AS exam_question_id,
         eq.exam_id,
         eq.question_id,
         eq.display_order,
         eq.weight_override,
         eq.question_snapshot,
         s.name AS subject_name
       FROM exam_questions eq
       JOIN questions q ON q.id = eq.question_id
       JOIN subjects s ON s.id = q.subject_id
       WHERE eq.exam_id = $1
       ORDER BY eq.display_order ASC`,
      [id],
    );

    const formatted = this.formatExamResponse(
      exam,
      accessRes.rows,
      questionsRes.rows,
      isStudentActor,
    );

    if (isStudentActor && studentCtx) {
      return {
        ...formatted,
        ...studentCtx,
      };
    }

    return formatted;
  }

  /**
   * Mesin Evaluasi Akses 4-Variabel Siswa (D-46):
   * Memeriksa kombinasi (1) OperationalSession (D-69), (2) ExamClassAccess (D-39/D-59),
   * (3) RemedialGrant (D-11/D-42), dan (4) ExamAttempt (D-12/D-43/D-45).
   */
  private async evaluateStudentExamsContext(
    studentUuid: string,
    classGroupId: string | undefined,
    examIds: string[],
    classAccessMap: Record<string, any[]>,
    examsById: Record<string, any>,
  ): Promise<
    Record<
      string,
      {
        studentAttemptState: 'IN_PROGRESS' | 'SUBMITTED' | 'REMEDIAL_AVAILABLE' | null;
        hasActiveRemedial: boolean;
        allowedAttemptNumber: number;
        canStudentStart: boolean;
        studentAccessReason: string;
        isOperationalSessionClosed: boolean;
      }
    >
  > {
    const opRes = await this.databaseService.query(
      'SELECT is_manually_closed FROM operational_sessions WHERE is_singleton = TRUE LIMIT 1',
    );
    const isSessionManuallyClosed = Boolean(opRes.rows[0]?.is_manually_closed);

    const attemptsRes = await this.databaseService.query(
      `SELECT exam_id, attempt_number, state
       FROM exam_attempts
       WHERE student_id = $1 AND exam_id = ANY($2::uuid[])
       ORDER BY attempt_number DESC`,
      [studentUuid, examIds],
    );

    const grantsRes = await this.databaseService.query(
      `SELECT id, exam_id, allowed_attempt_number, allows_outside_operational_hours
       FROM remedial_grants
       WHERE student_id = $1
         AND exam_id = ANY($2::uuid[])
         AND status = 'ACTIVE'
         AND (valid_until IS NULL OR valid_until > NOW())
       ORDER BY allowed_attempt_number DESC`,
      [studentUuid, examIds],
    );

    const attemptsByExam: Record<string, any[]> = {};
    for (const row of attemptsRes.rows) {
      if (!attemptsByExam[row.exam_id]) attemptsByExam[row.exam_id] = [];
      attemptsByExam[row.exam_id].push(row);
    }

    const grantsByExam: Record<string, any[]> = {};
    for (const row of grantsRes.rows) {
      if (!grantsByExam[row.exam_id]) grantsByExam[row.exam_id] = [];
      grantsByExam[row.exam_id].push(row);
    }

    const nowMs = Date.now();
    const result: Record<string, any> = {};

    for (const examId of examIds) {
      const exam = examsById[examId];
      const examAttempts = attemptsByExam[examId] || [];
      const examGrants = grantsByExam[examId] || [];
      const accessRows = classAccessMap[examId] || [];
      const classAccess = accessRows.find((r) => r.class_group_id === classGroupId);

      const inProgress = examAttempts.find((a) => a.state === 'IN_PROGRESS');
      const submittedAttempts = examAttempts.filter((a) => a.state === 'SUBMITTED');
      const maxSubmittedNum = submittedAttempts.reduce(
        (max, a) => Math.max(max, Number(a.attempt_number || 1)),
        0,
      );

      // Cari izin remedial aktif yang belum terpakai pada nomor percobaannya (D-42)
      const unusedGrant = examGrants.find(
        (g) =>
          !submittedAttempts.some(
            (sa) => Number(sa.attempt_number) === Number(g.allowed_attempt_number),
          ),
      );

      // 1. D-43: Percobaan IN_PROGRESS di database tidak diputus oleh penutupan sesi/jam penguncian
      if (inProgress) {
        result[examId] = {
          studentAttemptState: 'IN_PROGRESS',
          hasActiveRemedial: Boolean(unusedGrant),
          allowedAttemptNumber: Number(inProgress.attempt_number || 1),
          canStudentStart: true,
          studentAccessReason: 'IN_PROGRESS_RESUME',
          isOperationalSessionClosed: isSessionManuallyClosed,
        };
        continue;
      }

      // 2. D-11 & D-42: Siswa memiliki izin remedial aktif yang belum terpakai
      if (unusedGrant) {
        const blockedByClosedSession =
          isSessionManuallyClosed && !Boolean(unusedGrant.allows_outside_operational_hours);
        result[examId] = {
          studentAttemptState: maxSubmittedNum > 0 ? 'REMEDIAL_AVAILABLE' : null,
          hasActiveRemedial: true,
          allowedAttemptNumber: Number(unusedGrant.allowed_attempt_number || maxSubmittedNum + 1),
          canStudentStart: !blockedByClosedSession,
          studentAccessReason: blockedByClosedSession
            ? 'OPERATIONAL_SESSION_CLOSED'
            : 'REMEDIAL_OPEN',
          isOperationalSessionClosed: isSessionManuallyClosed,
        };
        continue;
      }

      // 3. D-12 & D-45: Default 1 percobaan per siswa per ujian (percobaan sudah digunakan)
      if (maxSubmittedNum >= 1) {
        result[examId] = {
          studentAttemptState: 'SUBMITTED',
          hasActiveRemedial: false,
          allowedAttemptNumber: maxSubmittedNum,
          canStudentStart: false,
          studentAccessReason: 'ALREADY_SUBMITTED',
          isOperationalSessionClosed: isSessionManuallyClosed,
        };
        continue;
      }

      // 4. D-69: Penutupan darurat sesi operasional global melampaui FORCE_OPEN untuk ujian baru
      if (isSessionManuallyClosed) {
        result[examId] = {
          studentAttemptState: null,
          hasActiveRemedial: false,
          allowedAttemptNumber: 1,
          canStudentStart: false,
          studentAccessReason: 'OPERATIONAL_SESSION_CLOSED',
          isOperationalSessionClosed: true,
        };
        continue;
      }

      // 5. D-39 & D-59: Evaluasi ExamClassAccess kelas siswa beserta jadwal auto_open_at / auto_close_at
      // (D-59: COMPLETED tidak pernah diubah scheduler; override manual mengalahkan jadwal otomatis)
      const rawClassStatus = classAccess?.access_status || 'NOT_OPEN';
      const isManualOverride = Boolean(classAccess?.is_manual_override);
      const autoClosePassed =
        !isManualOverride &&
        rawClassStatus !== 'COMPLETED' &&
        Boolean(classAccess?.auto_close_at) &&
        new Date(classAccess.auto_close_at).getTime() <= nowMs;
      const autoOpenReached =
        !isManualOverride &&
        rawClassStatus === 'NOT_OPEN' &&
        Boolean(classAccess?.auto_open_at) &&
        new Date(classAccess.auto_open_at).getTime() <= nowMs &&
        !autoClosePassed;

      if (exam?.status === 'CLOSED' || rawClassStatus === 'COMPLETED') {
        result[examId] = {
          studentAttemptState: null,
          hasActiveRemedial: false,
          allowedAttemptNumber: 1,
          canStudentStart: false,
          studentAccessReason: 'COMPLETED',
          isOperationalSessionClosed: false,
        };
      } else if (rawClassStatus === 'ACCESS_CLOSED' || autoClosePassed) {
        result[examId] = {
          studentAttemptState: null,
          hasActiveRemedial: false,
          allowedAttemptNumber: 1,
          canStudentStart: false,
          studentAccessReason: 'ACCESS_CLOSED',
          isOperationalSessionClosed: false,
        };
      } else if (
        (exam?.status === 'ACTIVE' || exam?.status === 'PUBLISHED') &&
        (rawClassStatus === 'OPEN' || autoOpenReached)
      ) {
        result[examId] = {
          studentAttemptState: null,
          hasActiveRemedial: false,
          allowedAttemptNumber: 1,
          canStudentStart: true,
          studentAccessReason: 'OPEN',
          isOperationalSessionClosed: false,
        };
      } else {
        result[examId] = {
          studentAttemptState: null,
          hasActiveRemedial: false,
          allowedAttemptNumber: 1,
          canStudentStart: false,
          studentAccessReason: 'NOT_OPEN',
          isOperationalSessionClosed: false,
        };
      }
    }

    return result;
  }

  /**
   * Pembaruan konfigurasi draf ujian
   */
  async updateExam(id: string, dto: UpdateExamDto, actorId: string, ip: string) {
    const existing = await this.getExamById(id);
    const client = await this.databaseService.getClient();

    try {
      await client.query('BEGIN');

      const updates: string[] = ['updated_at = NOW()'];
      const values: any[] = [];
      let idx = 1;

      if (dto.title) {
        updates.push(`title = $${idx++}`);
        values.push(dto.title.trim());
      }

      if (dto.subjectId || dto.subject) {
        const subId = await this.resolveSubjectId((dto.subjectId || dto.subject)!);
        updates.push(`subject_id = $${idx++}`);
        values.push(subId);
      }

      if (dto.durationMinutes !== undefined) {
        updates.push(`duration_minutes = $${idx++}`);
        values.push(Number(dto.durationMinutes));
      }

      if (dto.lateToleranceMinutes !== undefined) {
        updates.push(`late_tolerance_minutes = $${idx++}`);
        values.push(Number(dto.lateToleranceMinutes));
      }

      if (dto.settings !== undefined) {
        updates.push(`settings = $${idx++}`);
        values.push(JSON.stringify(dto.settings));
      }

      if (dto.isArchived !== undefined || dto.archived !== undefined) {
        updates.push(`is_archived = $${idx++}`);
        values.push(Boolean(dto.isArchived ?? dto.archived));
      }

      values.push(id);
      await client.query(`UPDATE exams SET ${updates.join(', ')} WHERE id = $${idx}`, values);

      // Sinkronisasi kelas jika dikirimkan
      if (dto.classes && Array.isArray(dto.classes)) {
        await client.query('DELETE FROM exam_class_accesses WHERE exam_id = $1', [id]);
        for (const cls of dto.classes) {
          const resolved = await this.resolveClassId(cls);
          await client.query(
            `INSERT INTO exam_class_accesses (exam_id, class_group_id, access_status)
             VALUES ($1, $2, 'NOT_OPEN')
             ON CONFLICT (exam_id, class_group_id) DO NOTHING`,
            [id, resolved.id],
          );
        }
      }

      await client.query('COMMIT');
      await this.logAudit(actorId, 'EXAM_UPDATED', 'exams', id, existing, dto, ip);

      return this.getExamById(id);
    } catch (err: any) {
      await client.query('ROLLBACK');
      throw new BadRequestException(`Gagal memperbarui ujian: ${err.message}`);
    } finally {
      client.release();
    }
  }

  /**
   * Menautkan butir soal dari Bank Soal ke Paket Ujian (Snapshot Otomatis)
   */
  async addQuestionToExam(examId: string, dto: AddExamQuestionDto, actorId: string, ip: string) {
    const exam = await this.getExamById(examId);
    if (exam.status === 'ACTIVE' || exam.status === 'CLOSED') {
      throw new BadRequestException('Tidak dapat menambah butir soal pada paket ujian yang sedang aktif atau sudah ditutup.');
    }

    const qRes = await this.databaseService.query('SELECT * FROM questions WHERE id = $1', [dto.questionId]);
    if (qRes.rows.length === 0) {
      throw new NotFoundException(`Butir soal '${dto.questionId}' tidak ditemukan di bank soal.`);
    }

    const q = qRes.rows[0];
    const optRes = await this.databaseService.query(
      'SELECT option_label AS "label", content, is_correct AS "isCorrect" FROM question_options WHERE question_id = $1 ORDER BY display_order ASC',
      [dto.questionId],
    );

    const snapshot = {
      id: q.id,
      question_type: q.question_type,
      content: q.content,
      weight: dto.weightOverride ? Number(dto.weightOverride) : Number(q.weight),
      answer_key: q.answer_key,
      alt_keys: q.alt_keys || [],
      attachment_ref: q.attachment_ref,
      options: optRes.rows,
    };

    let displayOrder = dto.displayOrder;
    if (!displayOrder) {
      const maxOrderRes = await this.databaseService.query(
        'SELECT COALESCE(MAX(display_order), 0) + 1 AS next_order FROM exam_questions WHERE exam_id = $1',
        [examId],
      );
      displayOrder = maxOrderRes.rows[0].next_order;
    }

    await this.databaseService.query(
      `INSERT INTO exam_questions (exam_id, question_id, display_order, weight_override, question_snapshot)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (exam_id, question_id) 
       DO UPDATE SET 
         display_order = EXCLUDED.display_order,
         weight_override = EXCLUDED.weight_override,
         question_snapshot = EXCLUDED.question_snapshot`,
      [examId, dto.questionId, displayOrder, dto.weightOverride || null, JSON.stringify(snapshot)],
    );

    await this.logAudit(actorId, 'EXAM_QUESTION_ATTACHED', 'exam_questions', dto.questionId, null, {
      examId,
      displayOrder,
      weightOverride: dto.weightOverride,
    }, ip);

    return this.getExamById(examId);
  }

  /**
   * Melepas butir soal dari paket ujian
   */
  async removeQuestionFromExam(examId: string, questionId: string, actorId: string, ip: string) {
    const exam = await this.getExamById(examId);
    if (exam.status === 'ACTIVE' || exam.status === 'CLOSED') {
      throw new BadRequestException('Tidak dapat menghapus butir soal dari paket ujian yang sedang aktif atau sudah ditutup.');
    }

    await this.databaseService.query(
      'DELETE FROM exam_questions WHERE exam_id = $1 AND question_id = $2',
      [examId, questionId],
    );

    await this.logAudit(actorId, 'EXAM_QUESTION_DETACHED', 'exam_questions', questionId, null, { examId }, ip);

    return {
      message: 'Butir soal berhasil dilepas dari paket ujian.',
      examId,
      questionId,
    };
  }

  /**
   * Mengubah status siklus hidup ujian (DRAFT -> PUBLISHED -> ACTIVE -> CLOSED) (D-14)
   */
  async updateExamStatus(id: string, rawStatus: string, actorId: string, ip: string) {
    const exam = await this.getExamById(id);
    let targetStatus = (rawStatus || '').trim().toUpperCase();

    if (targetStatus === 'READY') {
      targetStatus = 'PUBLISHED';
    }

    if (!['DRAFT', 'PUBLISHED', 'ACTIVE', 'CLOSED'].includes(targetStatus)) {
      throw new BadRequestException(
        `Status '${rawStatus}' tidak sah. Pilihan: DRAFT, PUBLISHED (READY), ACTIVE, CLOSED (D-14).`,
      );
    }

    // Validasi publikasi: paket wajib memiliki minimal 1 soal
    if (targetStatus === 'PUBLISHED' || targetStatus === 'ACTIVE') {
      if (exam.questionsCount === 0) {
        throw new BadRequestException(
          'Paket ujian tidak dapat dipublikasikan karena belum memiliki butir soal.',
        );
      }
    }

    await this.databaseService.query('UPDATE exams SET status = $1, updated_at = NOW() WHERE id = $2', [
      targetStatus,
      id,
    ]);

    await this.logAudit(actorId, 'EXAM_STATUS_CHANGED', 'exams', id, { status: exam.status }, { status: targetStatus }, ip);

    return this.getExamById(id);
  }

  /**
   * Mengatur izin akses rombel kelas (OPEN, NOT_OPEN, ACCESS_CLOSED, FORCE_OPEN, LOCKED_CLOSED) (D-39)
   */
  async updateClassAccess(
    examId: string,
    classIdentifier: string,
    dto: UpdateClassAccessDto,
    actorId: string,
    ip: string,
  ) {
    const exam = await this.getExamById(examId);
    const resolvedClass = await this.resolveClassId(classIdentifier);

    // Pastikan relasi exam_class_accesses ada
    const existing = await this.databaseService.query(
      'SELECT * FROM exam_class_accesses WHERE exam_id = $1 AND class_group_id = $2',
      [examId, resolvedClass.id],
    );

    if (existing.rows.length === 0) {
      await this.databaseService.query(
        `INSERT INTO exam_class_accesses (exam_id, class_group_id, access_status)
         VALUES ($1, $2, 'NOT_OPEN')`,
        [examId, resolvedClass.id],
      );
    }

    const updates: string[] = ['updated_at = NOW()'];
    const values: any[] = [];
    let idx = 1;

    const targetStatus = dto.accessStatus || dto.status;
    const overrideVal = dto.manualOverrideStatus !== undefined ? dto.manualOverrideStatus : dto.manualOverride;
    let finalAccessStatus: string | null = null;

    if (overrideVal === 'FORCE_OPEN') {
      finalAccessStatus = 'OPEN';
    } else if (overrideVal === 'LOCKED_CLOSED') {
      finalAccessStatus = 'ACCESS_CLOSED';
    } else if (targetStatus) {
      finalAccessStatus = targetStatus;
    }

    if (finalAccessStatus) {
      updates.push(`access_status = $${idx++}`);
      values.push(finalAccessStatus);
    }

    if (dto.autoOpenAt !== undefined) {
      updates.push(`auto_open_at = $${idx++}`);
      values.push(dto.autoOpenAt ? new Date(dto.autoOpenAt) : null);
    }

    if (dto.autoCloseAt !== undefined) {
      updates.push(`auto_close_at = $${idx++}`);
      values.push(dto.autoCloseAt ? new Date(dto.autoCloseAt) : null);
    }

    if (overrideVal !== undefined) {
      updates.push(`manual_override_status = $${idx++}`);
      values.push(overrideVal);

      updates.push(`is_manual_override = $${idx++}`);
      values.push(overrideVal !== null);
    }

    values.push(examId, resolvedClass.id);
    await this.databaseService.query(
      `UPDATE exam_class_accesses SET ${updates.join(', ')} WHERE exam_id = $${idx++} AND class_group_id = $${idx}`,
      values,
    );

    await this.logAudit(actorId, 'EXAM_ACCESS_OVERRIDDEN', 'exam_class_accesses', resolvedClass.id, null, {
      examId,
      classGroupId: resolvedClass.id,
      dto,
    }, ip);

    return this.getExamById(examId);
  }

  /**
   * Penyerahan lembar ujian & eksekusi Auto-Scoring Engine (D-64, D-50, D-33, D-63)
   */
  async submitExamAttempt(examId: string, dto: SubmitAttemptDto, ip: string) {
    const exam = await this.getExamById(examId);

    if (exam.status === 'DRAFT') {
      throw new BadRequestException('Paket ujian masih berstatus DRAFT dan belum dapat dikerjakan.');
    }

    // Resolusi siswa
    const studentRes = await this.databaseService.query(
      'SELECT id, student_id, full_name, class_group_id FROM students WHERE id::text = $1 OR student_id = $1',
      [dto.studentId.trim()],
    );

    if (studentRes.rows.length === 0) {
      throw new NotFoundException(`Siswa dengan ID '${dto.studentId}' tidak ditemukan.`);
    }

    const student = studentRes.rows[0];
    const classGroupId = student.class_group_id;

    // Ambil seluruh butir soal snapshot pada ujian
    const examQuestionsRes = await this.databaseService.query(
      'SELECT question_id, weight_override, question_snapshot FROM exam_questions WHERE exam_id = $1 ORDER BY display_order ASC',
      [examId],
    );

    if (examQuestionsRes.rows.length === 0) {
      throw new BadRequestException('Paket ujian tidak memiliki butir soal yang dapat dinilai.');
    }

    // Evaluasi toleransi keterlambatan (D-33, D-63)
    const accessRes = await this.databaseService.query(
      'SELECT auto_close_at, access_status FROM exam_class_accesses WHERE exam_id = $1 AND class_group_id = $2',
      [examId, classGroupId],
    );

    const now = new Date();
    let isLate = false;

    if (exam.status === 'CLOSED') {
      isLate = true;
    } else if (
      accessRes.rows.length > 0 &&
      (accessRes.rows[0].access_status === 'ACCESS_CLOSED' ||
        accessRes.rows[0].access_status === 'COMPLETED')
    ) {
      isLate = true;
    } else if (accessRes.rows.length > 0 && accessRes.rows[0].auto_close_at) {
      const closeTime = new Date(accessRes.rows[0].auto_close_at).getTime();
      const deadline = closeTime + exam.lateToleranceMinutes * 60 * 1000;
      isLate = now.getTime() > deadline;
    } else if (dto.startedAt) {
      const startTime = new Date(dto.startedAt).getTime();
      const deadline = startTime + (exam.durationMinutes + exam.lateToleranceMinutes) * 60 * 1000;
      isLate = now.getTime() > deadline;
    }

    const arrivalStatus: 'ON_TIME' | 'LATE' = isLate ? 'LATE' : 'ON_TIME';

    // Eksekusi Auto-Scoring Engine
    const evalResult = this.scoringEngine.evaluateAttempt(examQuestionsRes.rows, dto.answers);

    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');

      const attemptNum = dto.attemptNumber || 1;

      // D-12 & D-13: Proteksi anti-timpa percobaan lama sekaligus idempotensi retry jaringan.
      // Jika percobaan (student_id, exam_id, attempt_number) sudah berstatus SUBMITTED di database,
      // kembalikan tanda terima asli secara idempoten tanpa menimpa jawaban atau timestamp lama.
      const existingAttemptRes = await client.query(
        `SELECT * FROM exam_attempts
         WHERE student_id = $1 AND exam_id = $2 AND attempt_number = $3
         FOR UPDATE`,
        [student.id, examId, attemptNum],
      );

      if (
        existingAttemptRes.rows.length > 0 &&
        existingAttemptRes.rows[0].state === 'SUBMITTED'
      ) {
        const existingAttempt = existingAttemptRes.rows[0];
        const existingAnsRes = await client.query(
          `SELECT question_id AS "questionId", answer_value AS "answerValue", final_score AS "finalScore", review_state AS "reviewState"
           FROM answers
           WHERE exam_attempt_id = $1`,
          [existingAttempt.id],
        );
        const storedEval = this.scoringEngine.evaluateAttempt(
          examQuestionsRes.rows,
          existingAnsRes.rows,
        );
        await client.query('COMMIT');

        return {
          id: existingAttempt.id,
          examId,
          studentId: student.student_id,
          studentName: student.full_name,
          attemptNumber: attemptNum,
          state: 'SUBMITTED',
          arrivalStatus: existingAttempt.arrival_status,
          hasLateAnswers: Boolean(existingAttempt.has_late_answers),
          provisionalScore:
            existingAttempt.provisional_score !== null
              ? Number(existingAttempt.provisional_score)
              : storedEval.provisionalScore,
          finalScore:
            existingAttempt.final_score !== null
              ? Number(existingAttempt.final_score)
              : null,
          gradingState: existingAttempt.grading_state || storedEval.gradingState,
          totalExamPoints: storedEval.totalExamPoints,
          submittedAt: existingAttempt.submitted_at,
          evaluatedAnswers: storedEval.answersEvaluated,
        };
      }

      // Periksa bila percobaan ini menggunakan izin remedial aktif (D-42)
      const grantRes = await client.query(
        `SELECT id FROM remedial_grants
         WHERE exam_id = $1
           AND student_id = $2
           AND allowed_attempt_number = $3
           AND status = 'ACTIVE'
           AND (valid_until IS NULL OR valid_until > NOW())
         LIMIT 1
         FOR UPDATE`,
        [examId, student.id, attemptNum],
      );
      const remedialGrantId = grantRes.rows[0]?.id || null;

      // Simpan atau perbarui lembar pengerjaan siswa (exam_attempts)
      const attemptRes = await client.query(
        `INSERT INTO exam_attempts (
           exam_id, student_id, class_group_id, remedial_grant_id, attempt_number,
           state, arrival_status, has_late_answers, provisional_score,
           grading_state, final_score, started_at, submitted_at, updated_at
         ) VALUES ($1, $2, $3, $4, $5, 'SUBMITTED', $6, $7, $8, $9, $10, $11, NOW(), NOW())
         ON CONFLICT (student_id, exam_id, attempt_number)
         DO UPDATE SET
           remedial_grant_id = COALESCE(exam_attempts.remedial_grant_id, EXCLUDED.remedial_grant_id),
           state = 'SUBMITTED',
           arrival_status = EXCLUDED.arrival_status,
           has_late_answers = EXCLUDED.has_late_answers,
           provisional_score = EXCLUDED.provisional_score,
           grading_state = EXCLUDED.grading_state,
           final_score = EXCLUDED.final_score,
           submitted_at = NOW(),
           updated_at = NOW()
         RETURNING *`,
        [
          examId,
          student.id,
          classGroupId,
          remedialGrantId,
          attemptNum,
          arrivalStatus,
          isLate,
          evalResult.provisionalScore,
          evalResult.gradingState,
          evalResult.finalScore,
          dto.startedAt ? new Date(dto.startedAt) : now,
        ],
      );

      const savedAttempt = attemptRes.rows[0];

      // Tautkan event keamanan Kiosk (mis. APP_SWITCHED) yang tercatat sebelum submit ke attempt resmi ini
      await client.query(
        `UPDATE security_events
         SET exam_attempt_id = $1
         WHERE student_id = $2
           AND exam_attempt_id IS NULL
           AND detail LIKE $3`,
        [savedAttempt.id, student.id, `%[examId=${examId}|attempt=${attemptNum}]%`],
      );

      if (remedialGrantId) {
        await client.query(
          `UPDATE remedial_grants SET status = 'USED', updated_at = NOW() WHERE id = $1`,
          [remedialGrantId],
        );
      }

      // Simpan rincian jawaban butir soal (answers)
      for (const ans of evalResult.answersEvaluated) {
        await client.query(
          `INSERT INTO answers (
             exam_attempt_id, exam_id, question_id, answer_value,
             arrival_status, auto_score, final_score, review_state, received_at
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
           ON CONFLICT (exam_attempt_id, question_id)
           DO UPDATE SET
             answer_value = EXCLUDED.answer_value,
             arrival_status = EXCLUDED.arrival_status,
             auto_score = EXCLUDED.auto_score,
             final_score = EXCLUDED.final_score,
             review_state = EXCLUDED.review_state,
             revision_number = answers.revision_number + 1,
             received_at = NOW()`,
          [
            savedAttempt.id,
            examId,
            ans.questionId,
            ans.answerValue,
            arrivalStatus,
            ans.autoScore,
            ans.finalScore,
            ans.reviewState,
          ],
        );
      }

      await client.query('COMMIT');

      await this.logAudit(null, 'EXAM_SUBMITTED', 'exam_attempts', savedAttempt.id, null, {
        examId,
        studentId: student.id,
        studentCode: student.student_id,
        studentName: student.full_name,
        classGroupId: student.class_group_id,
        provisionalScore: evalResult.provisionalScore,
        gradingState: evalResult.gradingState,
        arrivalStatus,
      }, ip);

      return {
        id: savedAttempt.id,
        examId,
        studentId: student.student_id,
        studentName: student.full_name,
        attemptNumber: attemptNum,
        state: 'SUBMITTED',
        arrivalStatus,
        hasLateAnswers: isLate,
        provisionalScore: evalResult.provisionalScore,
        finalScore: evalResult.finalScore,
        gradingState: evalResult.gradingState,
        totalExamPoints: evalResult.totalExamPoints,
        submittedAt: savedAttempt.submitted_at,
        evaluatedAnswers: evalResult.answersEvaluated,
      };
    } catch (err: any) {
      await client.query('ROLLBACK');
      throw new BadRequestException(`Gagal mengumpulkan lembar ujian: ${err.message}`);
    } finally {
      client.release();
    }
  }

  /**
   * Autosave batch jawaban parsial dari Room SQLite Android (ST7-04).
   *
   * Kepatuhan Regulasi:
   * - D-13 / D-43: Autosave hanya "cermin progres". Jawaban lokal di HP tetap sumber kebenaran sampai
   *   Submit resmi (`submit-attempt`) yang selalu menimpa seluruh butir secara otoritatif.
   * - D-43: Percobaan `IN_PROGRESS` yang sudah tercatat tidak pernah diputus oleh penutupan akses/sesi.
   * - D-31 / A16: Percobaan BARU hanya boleh tercipta bila server memvalidasi akses siswa saat itu juga.
   * - F-01 (SECURITY_OFFLINE_DESIGN.md §3.3): Revisi server-authoritative per butir. Kiriman tertunda
   *   dari perangkat yang tidak aktif dengan `base_revision` basi ditolak (`STALE_DEVICE_MUTATION`)
   *   tanpa menimpa jawaban yang lebih baru. Perangkat aktif mendapat kelonggaran karena urutan
   *   pengirimannya dijamin FIFO oleh mesin sinkronisasi Android.
   * - F-03 (API_DESIGN.md §3.3): Header `Idempotency-Key` + `request_hash` SHA-256 pada tabel
   *   `idempotency_keys` (scope `AUTOSAVE_ANSWERS`) dalam satu transaksi ACID.
   */
  async autosaveAnswers(examId: string, dto: AutosaveBatchDto, idempotencyKey?: string) {
    if (!GENERIC_UUID_PATTERN.test(String(examId || ''))) {
      throw new BadRequestException('ID paket ujian tidak sah.');
    }

    const normalizedKey = idempotencyKey?.trim().toLowerCase() || null;
    if (normalizedKey && !GENERIC_UUID_PATTERN.test(normalizedKey)) {
      throw new BadRequestException('Header Idempotency-Key harus berupa UUID.');
    }

    const examRes = await this.databaseService.query(
      'SELECT id, status, is_archived FROM exams WHERE id = $1',
      [examId],
    );
    if (examRes.rows.length === 0) {
      throw new NotFoundException(`Paket ujian dengan ID '${examId}' tidak ditemukan.`);
    }
    const examRow = examRes.rows[0];
    if (examRow.status === 'DRAFT' || Boolean(examRow.is_archived)) {
      throw new ForbiddenException('Paket ujian ini belum tersedia untuk siswa.');
    }

    const studentRes = await this.databaseService.query(
      'SELECT id, student_id, full_name, class_group_id FROM students WHERE id::text = $1 OR student_id = $1',
      [dto.student_id.trim()],
    );
    if (studentRes.rows.length === 0) {
      throw new NotFoundException(`Siswa dengan ID '${dto.student_id}' tidak ditemukan.`);
    }
    const student = studentRes.rows[0];
    const attemptNum = Math.max(1, Math.floor(Number(dto.attempt_number || 1)));
    const deviceSessionId = dto.device_session_id.trim().toLowerCase();

    // Satu butir soal cukup diwakili mutasi lokal terakhirnya (local_mutation_seq tertinggi)
    const latestByQuestion = new Map<string, AutosaveAnswerItemDto>();
    for (const item of dto.answers) {
      const qid = item.question_id.trim().toLowerCase();
      const prev = latestByQuestion.get(qid);
      if (!prev || Number(item.local_mutation_seq || 0) >= Number(prev.local_mutation_seq || 0)) {
        latestByQuestion.set(qid, item);
      }
    }
    const questionIds = Array.from(latestByQuestion.keys());

    // Hanya butir yang memang terdaftar pada paket ujian ini yang boleh disimpan (FK exam_questions)
    const eqRes = await this.databaseService.query(
      'SELECT question_id FROM exam_questions WHERE exam_id = $1 AND question_id = ANY($2::uuid[])',
      [examId, questionIds],
    );
    const validQuestionIds = new Set<string>(
      eqRes.rows.map((r: any) => String(r.question_id).toLowerCase()),
    );

    // D-31 / A16: Percobaan baru wajib lolos Mesin Evaluasi Akses 4-Variabel (D-46) saat ini juga
    const existingAttemptRes = await this.databaseService.query(
      `SELECT id FROM exam_attempts
       WHERE student_id = $1 AND exam_id = $2 AND attempt_number = $3
       LIMIT 1`,
      [student.id, examId, attemptNum],
    );
    if (existingAttemptRes.rows.length === 0) {
      const accessCtx: any = await this.getExamById(examId, {
        id: student.id,
        role: 'STUDENT',
        classGroupId: student.class_group_id,
      });
      if (Number(accessCtx?.allowedAttemptNumber || 1) !== attemptNum) {
        throw new ForbiddenException(
          'Nomor percobaan ujian tidak sesuai dengan izin yang berlaku. Jawabanmu tetap aman di perangkat ini.',
        );
      }
    }

    const requestHash = createHash('sha256')
      .update(
        JSON.stringify({
          device_session_id: deviceSessionId,
          student: student.id,
          attempt_number: attemptNum,
          answers: dto.answers.map((a) => ({
            question_id: a.question_id,
            answer_value: a.answer_value ?? null,
            base_revision: a.base_revision ?? 0,
            local_mutation_seq: a.local_mutation_seq ?? 0,
            client_recorded_at: a.client_recorded_at ?? null,
          })),
        }),
      )
      .digest('hex');

    const client = await this.databaseService.getClient();
    try {
      await client.query('BEGIN');

      await client.query(
        `INSERT INTO exam_attempts (
           exam_id, student_id, class_group_id, attempt_number, state,
           active_device_session_id, started_at, updated_at
         ) VALUES ($1, $2, $3, $4, 'IN_PROGRESS', $5, NOW(), NOW())
         ON CONFLICT (student_id, exam_id, attempt_number) DO NOTHING`,
        [examId, student.id, student.class_group_id, attemptNum, deviceSessionId],
      );

      const attemptRes = await client.query(
        `SELECT id, state, active_device_session_id
         FROM exam_attempts
         WHERE student_id = $1 AND exam_id = $2 AND attempt_number = $3
         FOR UPDATE`,
        [student.id, examId, attemptNum],
      );
      const attempt = attemptRes.rows[0];
      const serverRecordedAt = new Date().toISOString();

      // F-03: Pemutaran ulang respons tersimpan untuk retry jaringan dengan kunci idempotensi yang sama
      if (normalizedKey) {
        const keyRes = await client.query(
          `SELECT request_hash, status, response_body
           FROM idempotency_keys
           WHERE attempt_id = $1 AND scope = 'AUTOSAVE_ANSWERS' AND key = $2`,
          [attempt.id, normalizedKey],
        );
        if (keyRes.rows.length > 0) {
          const keyRow = keyRes.rows[0];
          if (keyRow.request_hash !== requestHash) {
            throw new UnprocessableEntityException(
              'IDEMPOTENCY_KEY_PAYLOAD_MISMATCH: Idempotency-Key sudah dipakai untuk isi paket jawaban yang berbeda.',
            );
          }
          if (keyRow.status === 'COMPLETED' && keyRow.response_body) {
            await client.query('COMMIT');
            const storedBody =
              typeof keyRow.response_body === 'string'
                ? JSON.parse(keyRow.response_body)
                : keyRow.response_body;
            return { ...storedBody, replayed: true };
          }
        }
      }

      // D-12 / D-13: Lembar yang sudah SUBMITTED tidak pernah ditimpa oleh autosave tertunda
      if (attempt.state === 'SUBMITTED') {
        await client.query('COMMIT');
        return {
          success: true,
          attempt_state: 'SUBMITTED',
          synced_count: 0,
          server_recorded_at: serverRecordedAt,
          updated_revisions: [],
          rejected: Array.from(latestByQuestion.values()).map((item) => ({
            question_id: item.question_id,
            reason: 'ATTEMPT_ALREADY_SUBMITTED',
            current_revision: null,
          })),
          replayed: false,
        };
      }

      const validIdList = questionIds.filter((qid) => validQuestionIds.has(qid));
      const currentRevRes =
        validIdList.length > 0
          ? await client.query(
              `SELECT question_id, revision_number
               FROM answers
               WHERE exam_attempt_id = $1 AND question_id = ANY($2::uuid[])`,
              [attempt.id, validIdList],
            )
          : { rows: [] as any[] };
      const currentRevMap = new Map<string, number>();
      for (const row of currentRevRes.rows) {
        currentRevMap.set(String(row.question_id).toLowerCase(), Number(row.revision_number));
      }

      const activeDevice = attempt.active_device_session_id
        ? String(attempt.active_device_session_id).toLowerCase()
        : null;
      const isActiveDevice = !activeDevice || activeDevice === deviceSessionId;

      const updatedRevisions: Array<{
        question_id: string;
        new_revision: number;
        local_mutation_seq: number;
      }> = [];
      const rejected: Array<{ question_id: string; reason: string; current_revision: number | null }> = [];

      for (const [qid, item] of latestByQuestion.entries()) {
        if (!validQuestionIds.has(qid)) {
          rejected.push({ question_id: item.question_id, reason: 'QUESTION_NOT_IN_EXAM', current_revision: null });
          continue;
        }

        const currentRevision = currentRevMap.get(qid);
        const baseRevision = Number(item.base_revision ?? 0);
        if (currentRevision !== undefined && baseRevision < currentRevision && !isActiveDevice) {
          rejected.push({
            question_id: item.question_id,
            reason: 'STALE_DEVICE_MUTATION',
            current_revision: currentRevision,
          });
          continue;
        }

        let clientRecordedAt = new Date(serverRecordedAt);
        if (item.client_recorded_at) {
          const parsed = new Date(item.client_recorded_at);
          if (!Number.isNaN(parsed.getTime())) clientRecordedAt = parsed;
        }

        const upsertRes = await client.query(
          `INSERT INTO answers (
             exam_attempt_id, exam_id, question_id, answer_value,
             revision_number, client_recorded_at, received_at
           ) VALUES ($1, $2, $3, $4, 1, $5, NOW())
           ON CONFLICT (exam_attempt_id, question_id)
           DO UPDATE SET
             answer_value = EXCLUDED.answer_value,
             revision_number = answers.revision_number + 1,
             client_recorded_at = EXCLUDED.client_recorded_at,
             received_at = NOW()
           RETURNING revision_number`,
          [attempt.id, examId, qid, item.answer_value ?? null, clientRecordedAt],
        );

        updatedRevisions.push({
          question_id: item.question_id,
          new_revision: Number(upsertRes.rows[0].revision_number),
          local_mutation_seq: Number(item.local_mutation_seq || 0),
        });
      }

      if (updatedRevisions.length > 0) {
        // Perangkat yang berhasil menulis menjadi sesi perangkat aktif attempt ini (F-01)
        await client.query(
          `UPDATE exam_attempts
           SET active_device_session_id = $1, updated_at = NOW()
           WHERE id = $2`,
          [deviceSessionId, attempt.id],
        );
      }

      const responseBody = {
        success: true,
        attempt_state: 'IN_PROGRESS',
        synced_count: updatedRevisions.length,
        server_recorded_at: serverRecordedAt,
        updated_revisions: updatedRevisions,
        rejected,
        replayed: false,
      };

      if (normalizedKey) {
        await client.query(
          `INSERT INTO idempotency_keys (
             key, scope, attempt_id, request_hash, status, response_code, response_body, expires_at
           ) VALUES ($1, 'AUTOSAVE_ANSWERS', $2, $3, 'COMPLETED', 200, $4::jsonb, NOW() + INTERVAL '24 hours')
           ON CONFLICT (attempt_id, scope, key) DO NOTHING`,
          [normalizedKey, attempt.id, requestHash, JSON.stringify(responseBody)],
        );
      }

      await client.query('COMMIT');
      return responseBody;
    } catch (err: any) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (err instanceof HttpException) throw err;
      this.logger.error(`Gagal memproses autosave batch: ${err?.message}`);
      throw new InternalServerErrorException(
        'Server belum berhasil menyimpan cadangan jawaban. Jawabanmu tetap aman di perangkat ini.',
      );
    } finally {
      client.release();
    }
  }

  /**
   * Penilaian Manual Guru untuk Butir Esai (D-50, D-63)
   */
  async gradeEssay(
    examId: string,
    dto: {
      attemptId: string;
      questionId: string;
      score: number;
      teacherNotes?: string;
    },
    teacherId: string,
    ip: string,
  ) {
    const exam = await this.getExamById(examId);

    // Pastikan attempt milik ujian yang bersangkutan
    const attemptRes = await this.databaseService.query(
      'SELECT * FROM exam_attempts WHERE id = $1 AND exam_id = $2',
      [dto.attemptId, examId],
    );
    if (attemptRes.rows.length === 0) {
      throw new NotFoundException(`Lembar pengerjaan '${dto.attemptId}' tidak ditemukan pada paket ujian ini.`);
    }
    // ST7-04: Lembar IN_PROGRESS (hasil autosave) masih dapat berubah dan akan ditimpa saat Submit resmi
    if (attemptRes.rows[0].state !== 'SUBMITTED') {
      throw new BadRequestException(
        'Siswa masih mengerjakan ujian ini. Penilaian esai baru dapat dilakukan setelah lembar jawaban dikirim.',
      );
    }

    // Perbarui butir jawaban
    const ansRes = await this.databaseService.query(
      `UPDATE answers 
       SET final_score = $1, review_state = 'REVIEWED', teacher_notes = $2, graded_by = $3, received_at = NOW()
       WHERE exam_attempt_id = $4 AND question_id = $5
       RETURNING *`,
      [dto.score, dto.teacherNotes || null, teacherId, dto.attemptId, dto.questionId],
    );

    if (ansRes.rows.length === 0) {
      throw new NotFoundException(`Butir soal '${dto.questionId}' tidak ditemukan dalam lembar jawaban.`);
    }

    // Ambil seluruh rincian jawaban pengerjaan ini untuk menentukan apakah ada esai yang belum dinilai
    const allAnsRes = await this.databaseService.query(
      'SELECT auto_score, final_score, review_state FROM answers WHERE exam_attempt_id = $1',
      [dto.attemptId],
    );

    const hasUnreviewed = allAnsRes.rows.some((a) => a.review_state === 'NEEDS_REVIEW');

    let totalFinalScore = 0;
    for (const a of allAnsRes.rows) {
      const s = a.final_score !== null ? Number(a.final_score) : (a.auto_score !== null ? Number(a.auto_score) : 0);
      totalFinalScore += s;
    }
    totalFinalScore = Number(totalFinalScore.toFixed(2));

    const newGradingState = hasUnreviewed ? 'NEEDS_REVIEW' : 'FULLY_GRADED';

    await this.databaseService.query(
      `UPDATE exam_attempts 
       SET final_score = $1, grading_state = $2, updated_at = NOW()
       WHERE id = $3`,
      [newGradingState === 'FULLY_GRADED' ? totalFinalScore : null, newGradingState, dto.attemptId],
    );

    await this.logAudit(teacherId, 'ESSAY_GRADED', 'answers', ansRes.rows[0].id, null, {
      examId,
      attemptId: dto.attemptId,
      questionId: dto.questionId,
      score: dto.score,
      newGradingState,
      totalFinalScore,
    }, ip);

    return {
      success: true,
      attemptId: dto.attemptId,
      questionId: dto.questionId,
      score: dto.score,
      gradingState: newGradingState,
      finalScore: newGradingState === 'FULLY_GRADED' ? totalFinalScore : null,
      message: 'Penilaian esai berhasil disimpan.',
    };
  }

  /**
   * Mengambil daftar lembar pengerjaan ujian
   */
  async getAttempts(examId: string, classGroupId?: string) {
    let query = `
      SELECT 
        ea.id,
        ea.exam_id AS "examId",
        ea.student_id AS "studentUuid",
        st.student_id AS "studentId",
        st.full_name AS "studentName",
        cg.id AS "classGroupId",
        cg.name AS "className",
        ea.attempt_number AS "attemptNumber",
        ea.state,
        ea.arrival_status AS "arrivalStatus",
        ea.has_late_answers AS "hasLateAnswers",
        ea.provisional_score AS "provisionalScore",
        ea.grading_state AS "gradingState",
        ea.final_score AS "finalScore",
        ea.started_at AS "startedAt",
        ea.submitted_at AS "submittedAt",
        (
          SELECT COUNT(*)::int
          FROM security_events se
          WHERE se.student_id = ea.student_id
            AND (
              se.exam_attempt_id = ea.id
              OR se.detail LIKE '%[examId=' || ea.exam_id::text || '|attempt=' || ea.attempt_number::text || ']%'
            )
        ) AS "securityEventCount"
      FROM exam_attempts ea
      JOIN students st ON st.id = ea.student_id
      JOIN class_groups cg ON cg.id = ea.class_group_id
      WHERE ea.exam_id = $1
    `;
    const params: any[] = [examId];

    if (classGroupId) {
      params.push(classGroupId);
      query += ` AND (cg.id::text = $2 OR LOWER(cg.name) = LOWER($2))`;
    }

    query += ` ORDER BY cg.name ASC, st.full_name ASC`;

    const res = await this.databaseService.query(query, params);
    return res.rows;
  }

  /**
   * Mencatat peristiwa keamanan Kiosk Android secara idempoten ke tabel `security_events`
   * serta membuat notifikasi observasional untuk Guru pengampu tanpa mendiskualifikasi siswa (D-22).
   */
  async reportSecurityEvent(
    examId: string,
    dto: ReportSecurityEventDto,
    ip: string,
  ) {
    const exam = await this.getExamById(examId);

    const studentRes = await this.databaseService.query(
      `SELECT st.id, st.student_id, st.full_name, st.class_group_id, cg.name AS class_name
       FROM students st
       JOIN class_groups cg ON cg.id = st.class_group_id
       WHERE st.id::text = $1 OR st.student_id = $1`,
      [dto.studentId.trim()],
    );

    if (studentRes.rows.length === 0) {
      throw new NotFoundException(`Siswa dengan ID '${dto.studentId}' tidak ditemukan.`);
    }

    const student = studentRes.rows[0];
    const attemptNum = Math.max(1, Number(dto.attemptNumber || 1));
    const normalizedEventType =
      dto.eventType === 'APP_SWITCH_DETECTED' ? 'APP_SWITCHED' : dto.eventType;

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const rawEventId = dto.eventId?.trim();
    const eventUuid = rawEventId && uuidRegex.test(rawEventId) ? rawEventId.toLowerCase() : randomUUID();

    // Cari exam_attempt bila sudah pernah dibuat sebelumnya
    const attemptRes = await this.databaseService.query(
      `SELECT id FROM exam_attempts
       WHERE student_id = $1 AND exam_id = $2 AND attempt_number = $3
       LIMIT 1`,
      [student.id, examId, attemptNum],
    );
    const examAttemptId: string | null = attemptRes.rows.length > 0 ? attemptRes.rows[0].id : null;

    const defaultDetailByType: Record<string, string> = {
      APP_SWITCHED: 'Siswa terdeteksi keluar sementara dari layar aplikasi ujian atau berpindah aplikasi.',
      APP_SWITCH_DETECTED: 'Siswa terdeteksi keluar sementara dari layar aplikasi ujian atau berpindah aplikasi.',
      MULTI_WINDOW_DETECTED: 'Perangkat terdeteksi mencoba mode layar terbelah (split-screen / multi-window).',
      KIOSK_UNPINNED: 'Penguncian layar (Screen Pinning) dilepas pada perangkat siswa.',
      EXAM_EXIT_CONFIRMED: 'Siswa keluar sementara dari layar pengerjaan ke beranda dengan konfirmasi izin pengawas.',
    };

    const humanDetail =
      dto.detail?.trim() ||
      defaultDetailByType[normalizedEventType] ||
      `Peristiwa keamanan terdeteksi (${normalizedEventType}).`;
    const metaTag = `[examId=${examId}|attempt=${attemptNum}]`;
    const storedDetail = humanDetail.includes(metaTag) ? humanDetail : `${metaTag} ${humanDetail}`;

    let occurredAtDate = new Date();
    if (dto.occurredAt) {
      const parsed = new Date(dto.occurredAt);
      if (!Number.isNaN(parsed.getTime())) {
        occurredAtDate = parsed;
      }
    }

    const insertRes = await this.databaseService.query(
      `INSERT INTO security_events (id, exam_attempt_id, student_id, event_type, detail, occurred_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO NOTHING
       RETURNING id, occurred_at`,
      [eventUuid, examAttemptId, student.id, normalizedEventType, storedDetail, occurredAtDate],
    );

    const isInserted = insertRes.rows.length > 0;

    if (isInserted) {
      await this.logAudit(
        null,
        'SECURITY_EVENT_RECORDED',
        'security_events',
        eventUuid,
        null,
        {
          examId,
          examTitle: exam.title,
          studentId: student.id,
          studentCode: student.student_id,
          studentName: student.full_name,
          className: student.class_name,
          attemptNumber: attemptNum,
          eventType: normalizedEventType,
          detail: humanDetail,
        },
        ip,
      );

      // Buat notifikasi observasional idempoten untuk Guru pembuat ujian (Baseline §5.11 & D-22)
      if (exam.createdBy && uuidRegex.test(String(exam.createdBy))) {
        try {
          await this.databaseService.query(
            `INSERT INTO notifications (
               recipient_user_id, type, title, content, link_url, event_key
             ) VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (event_key) DO NOTHING`,
            [
              exam.createdBy,
              'Keamanan',
              `Catatan Pengawasan: ${student.full_name} (${student.class_name})`,
              `${student.full_name} (${student.student_id}) tercatat ${normalizedEventType} saat mengerjakan "${exam.title}". Jawaban siswa tetap aman dan tidak digugurkan otomatis.`,
              `/teacher/exams/${examId}/monitor`,
              `SEC_EVT_${eventUuid}`,
            ],
          );
        } catch (notifErr: any) {
          this.logger.warn(`Gagal membuat notifikasi peristiwa keamanan: ${notifErr.message}`);
        }
      }
    }

    return {
      id: eventUuid,
      examId,
      examAttemptId,
      studentId: student.student_id,
      studentName: student.full_name,
      className: student.class_name,
      attemptNumber: attemptNum,
      eventType: normalizedEventType,
      detail: humanDetail,
      occurredAt: occurredAtDate.toISOString(),
      duplicate: !isInserted,
    };
  }

  /**
   * Mengambil daftar peristiwa keamanan pada paket ujian (observasional — D-22)
   */
  async getSecurityEvents(examId: string, classGroupId?: string) {
    await this.getExamById(examId);

    let query = `
      SELECT
        se.id,
        COALESCE(ea.exam_id, $1::uuid) AS "examId",
        se.exam_attempt_id AS "examAttemptId",
        st.id AS "studentUuid",
        st.student_id AS "studentId",
        st.full_name AS "studentName",
        cg.id AS "classGroupId",
        cg.name AS "className",
        COALESCE(ea.attempt_number, 1) AS "attemptNumber",
        se.event_type AS "eventType",
        se.detail,
        se.occurred_at AS "occurredAt"
      FROM security_events se
      LEFT JOIN exam_attempts ea ON ea.id = se.exam_attempt_id
      JOIN students st ON st.id = se.student_id
      JOIN class_groups cg ON cg.id = st.class_group_id
      WHERE (ea.exam_id = $1 OR se.detail LIKE $2)
    `;
    const params: any[] = [examId, `%[examId=${examId}|%`];

    if (classGroupId) {
      params.push(classGroupId);
      query += ` AND (cg.id::text = $3 OR LOWER(cg.name) = LOWER($3))`;
    }

    query += ` ORDER BY se.occurred_at DESC`;

    const res = await this.databaseService.query(query, params);
    return res.rows.map((row: any) => {
      const rawDetail = String(row.detail || '');
      const cleanDetail = rawDetail.replace(/^\[examId=[^\]]+\]\s*/, '');
      const parsedAttemptMatch = rawDetail.match(/\|attempt=(\d+)\]/);
      const resolvedAttempt = parsedAttemptMatch
        ? Number(parsedAttemptMatch[1])
        : Number(row.attemptNumber || 1);
      return {
        ...row,
        attemptNumber: resolvedAttempt,
        detail: cleanDetail,
      };
    });
  }

  /**
   * Menghapus atau mengarsipkan paket ujian
   */
  async deleteExam(id: string, actorId: string, ip: string) {
    const existing = await this.getExamById(id);

    // Cek apakah sudah ada lembar pengerjaan siswa
    const attemptCheck = await this.databaseService.query(
      'SELECT 1 FROM exam_attempts WHERE exam_id = $1 LIMIT 1',
      [id],
    );

    if (attemptCheck.rows.length > 0) {
      // Alihkan ke arsip agar data akademik siswa tidak hilang
      await this.databaseService.query('UPDATE exams SET is_archived = TRUE, updated_at = NOW() WHERE id = $1', [id]);
      await this.logAudit(actorId, 'EXAM_ARCHIVED', 'exams', id, existing, { is_archived: true }, ip);
      return {
        id,
        message: 'Paket ujian berhasil diarsipkan karena telah memiliki lembar pengerjaan siswa.',
        archived: true,
      };
    }

    await this.databaseService.query('DELETE FROM exams WHERE id = $1', [id]);
    await this.logAudit(actorId, 'EXAM_DELETED', 'exams', id, existing, null, ip);

    return {
      id,
      message: 'Paket ujian berhasil dihapus permanen.',
      archived: false,
    };
  }

  /**
   * Pemformatan amplop respons kanonis selaras antarmuka frontend Stage 4 (ExamItem).
   * Bila sanitizeForStudent = true, kunci jawaban (correctOptionIndex, correctBool, keys, rubric, isCorrect) dihapus.
   */
  private formatExamResponse(
    exam: any,
    accessRows: any[],
    questionRows: any[],
    sanitizeForStudent = false,
  ) {
    const classes = accessRows.map((r) => r.class_name);
    const accessMap: Record<string, any> = {};

    accessRows.forEach((r) => {
      let formattedAt = '';
      if (r.updated_at) {
        try {
          formattedAt =
            new Date(r.updated_at)
              .toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
                timeZone: 'Asia/Makassar',
              })
              .replace('.', ':') + ' WITA';
        } catch {
          formattedAt = new Date(r.updated_at).toLocaleTimeString('id-ID');
        }
      }

      accessMap[r.class_name] = {
        status: r.access_status,
        at: formattedAt,
        autoOpen: r.auto_open_at ? new Date(r.auto_open_at).toISOString() : undefined,
        autoClose: r.auto_close_at ? new Date(r.auto_close_at).toISOString() : undefined,
        ov: r.manual_override_status || null,
      };
    });

    const formattedQuestions = questionRows.map((qr) => {
      const snap = typeof qr.question_snapshot === 'string' ? JSON.parse(qr.question_snapshot) : qr.question_snapshot;
      const effectiveWeight = qr.weight_override ? Number(qr.weight_override) : Number(snap.weight || 1.0);

      let frontendType = 'pg';
      switch (snap.question_type) {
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

      const options = Array.isArray(snap.options) ? snap.options : [];

      const baseQuestion = {
        id: qr.question_id,
        examQuestionId: qr.exam_question_id,
        displayOrder: qr.display_order,
        type: frontendType,
        subject: qr.subject_name || exam.subject_name,
        text: snap.content,
        points: effectiveWeight,
        weight: effectiveWeight,
        required: true,
        usedInExamsCount: 1,
        attachmentRef: snap.attachment_ref,
        options: options.map((o: any) => (typeof o === 'object' ? o.content : String(o))),
      };

      if (sanitizeForStudent) {
        return {
          ...baseQuestion,
          optionsDetail: options.map((o: any, idx: number) => ({
            label:
              typeof o === 'object' && o.label
                ? String(o.label)
                : String.fromCharCode(65 + idx),
            content: typeof o === 'object' ? String(o.content ?? '') : String(o),
          })),
        };
      }

      return {
        ...baseQuestion,
        optionsDetail: options,
        correctOptionIndex: options.findIndex((o: any) => o.isCorrect === true),
        correctBool: snap.question_type === 'TRUE_FALSE' ? snap.answer_key === 'TRUE' : undefined,
        keys: snap.answer_key ? [snap.answer_key, ...(snap.alt_keys || [])] : snap.alt_keys || [],
        rubric: snap.question_type === 'ESSAY' && Array.isArray(snap.alt_keys) && snap.alt_keys.length > 0 ? snap.alt_keys[0] : undefined,
      };
    });

    const prep: 'DRAFT' | 'READY' = exam.status === 'PUBLISHED' || exam.status === 'ACTIVE' ? 'READY' : 'DRAFT';

    return {
      id: exam.id,
      title: exam.title,
      subject: exam.subject_name,
      subjectId: exam.subject_id,
      prep,
      status: exam.status,
      created: exam.created_at,
      createdAt: exam.created_at,
      updatedAt: exam.updated_at,
      teacherName: exam.teacher_name,
      createdBy: exam.created_by,
      durationMinutes: Number(exam.duration_minutes),
      lateToleranceMinutes: Number(exam.late_tolerance_minutes),
      settings: exam.settings || { shuffleQ: false, shuffleOpt: false },
      classes,
      accessMap,
      questionsCount: Number(exam.questions_count || 0),
      totalPoints: Number(exam.total_points || 0),
      archived: Boolean(exam.is_archived),
      questions: formattedQuestions,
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
      let validActorUserId: string | null = null;
      if (actorId) {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(actorId);
        if (isUuid) {
          const userCheck = await this.databaseService.query(
            'SELECT id FROM users WHERE id = $1',
            [actorId],
          );
          if (userCheck.rows.length > 0) {
            validActorUserId = userCheck.rows[0].id;
          }
        }
      }

      await this.databaseService.query(
        `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, payload_before, payload_after, ip_address)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          validActorUserId,
          action,
          entityType,
          entityId,
          before ? JSON.stringify(before) : null,
          after ? JSON.stringify(after) : null,
          ip || '127.0.0.1',
        ],
      );
    } catch (err: any) {
      this.logger.error(`Gagal mencatat audit log ujian: ${err.message}`);
    }
  }
}
