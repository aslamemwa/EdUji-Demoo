import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  ForbiddenException,
  Headers,
} from '@nestjs/common';
import { ExamsService } from './exams.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { QueryExamDto } from './dto/query-exam.dto';
import { AddExamQuestionDto } from './dto/add-exam-question.dto';
import { UpdateExamStatusDto } from './dto/update-exam-status.dto';
import { UpdateClassAccessDto } from './dto/update-class-access.dto';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { GradeEssayDto } from './dto/grade-essay.dto';
import { ReportSecurityEventDto } from './dto/report-security-event.dto';
import { AutosaveBatchDto } from './dto/autosave-batch.dto';

@Controller('exams')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  /**
   * Membuat paket ujian baru (DRAFT)
   */
  @Post()
  @Roles('TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.CREATED)
  async createExam(@Body() dto: CreateExamDto, @Req() req: any) {
    const actorId = req.user?.id;
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.createExam(dto, actorId, ip);
  }

  /**
   * Mengambil daftar paket ujian dengan filter & pagination
   * (Untuk role STUDENT: menyertakan evaluasi 4-variabel D-46, status percobaan D-12/D-45, & sesi D-69)
   */
  @Get()
  @Roles('TEACHER', 'ADMIN', 'STUDENT')
  async getExams(@Query() query: QueryExamDto, @Req() req: any) {
    return this.examsService.getExams(query, req.user);
  }

  /**
   * Mengambil detail satu paket ujian lengkap
   * (Untuk role STUDENT: memvalidasi hak akses kelas/remedial & menyensor kunci jawaban sesuai Baseline §5.11)
   */
  @Get(':id')
  @Roles('TEACHER', 'ADMIN', 'STUDENT')
  async getExamById(@Param('id') id: string, @Req() req: any) {
    return this.examsService.getExamById(id, req.user);
  }

  /**
   * Memperbarui konfigurasi paket ujian (DRAFT)
   */
  @Put(':id')
  @Roles('TEACHER', 'ADMIN')
  async updateExamPut(
    @Param('id') id: string,
    @Body() dto: UpdateExamDto,
    @Req() req: any,
  ) {
    const actorId = req.user?.id;
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.updateExam(id, dto, actorId, ip);
  }

  @Patch(':id')
  @Roles('TEACHER', 'ADMIN')
  async updateExamPatch(
    @Param('id') id: string,
    @Body() dto: UpdateExamDto,
    @Req() req: any,
  ) {
    const actorId = req.user?.id;
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.updateExam(id, dto, actorId, ip);
  }

  /**
   * Menautkan butir soal ke paket ujian
   */
  @Post(':id/questions')
  @Roles('TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.CREATED)
  async addQuestionToExam(
    @Param('id') examId: string,
    @Body() dto: AddExamQuestionDto,
    @Req() req: any,
  ) {
    const actorId = req.user?.id;
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.addQuestionToExam(examId, dto, actorId, ip);
  }

  /**
   * Melepas butir soal dari paket ujian
   */
  @Delete(':id/questions/:qid')
  @Roles('TEACHER', 'ADMIN')
  async removeQuestionFromExam(
    @Param('id') examId: string,
    @Param('qid') questionId: string,
    @Req() req: any,
  ) {
    const actorId = req.user?.id;
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.removeQuestionFromExam(examId, questionId, actorId, ip);
  }

  /**
   * Memperbarui status siklus hidup ujian (DRAFT -> PUBLISHED -> ACTIVE -> CLOSED)
   */
  @Patch(':id/status')
  @Roles('TEACHER', 'ADMIN')
  async updateExamStatus(
    @Param('id') id: string,
    @Body() dto: UpdateExamStatusDto,
    @Req() req: any,
  ) {
    const actorId = req.user?.id;
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.updateExamStatus(id, dto.status, actorId, ip);
  }

  /**
   * Mengatur izin akses rombel kelas terhadap ujian
   */
  @Patch(':id/classes/:classId/access')
  @Roles('TEACHER', 'ADMIN')
  async updateClassAccess(
    @Param('id') examId: string,
    @Param('classId') classId: string,
    @Body() dto: UpdateClassAccessDto,
    @Req() req: any,
  ) {
    const actorId = req.user?.id;
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.updateClassAccess(examId, classId, dto, actorId, ip);
  }

  @Put(':id/access/:classId')
  @Roles('TEACHER', 'ADMIN')
  async updateClassAccessPut(
    @Param('id') examId: string,
    @Param('classId') classId: string,
    @Body() dto: UpdateClassAccessDto,
    @Req() req: any,
  ) {
    const actorId = req.user?.id;
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.updateClassAccess(examId, classId, dto, actorId, ip);
  }

  @Patch(':id/access/:classId')
  @Roles('TEACHER', 'ADMIN')
  async updateClassAccessPatch(
    @Param('id') examId: string,
    @Param('classId') classId: string,
    @Body() dto: UpdateClassAccessDto,
    @Req() req: any,
  ) {
    const actorId = req.user?.id;
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.updateClassAccess(examId, classId, dto, actorId, ip);
  }

  /**
   * Mengambil daftar lembar pengerjaan siswa pada paket ujian
   */
  @Get(':id/attempts')
  @Roles('TEACHER', 'ADMIN')
  async getAttempts(
    @Param('id') examId: string,
    @Query('classGroupId') classGroupId: string,
  ) {
    return this.examsService.getAttempts(examId, classGroupId);
  }

  /**
   * Penilaian manual butir soal esai oleh Guru (D-50, D-63)
   */
  @Post(':id/grade-essay')
  @Roles('TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  async gradeEssay(
    @Param('id') examId: string,
    @Body() dto: GradeEssayDto,
    @Req() req: any,
  ) {
    const teacherId = req.user?.id;
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.gradeEssay(examId, dto, teacherId, ip);
  }

  /**
   * Penyerahan lembar ujian siswa & pemicu Auto-Scoring Engine
   */
  @Post(':id/submit-attempt')
  @Roles('STUDENT', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  async submitExamAttempt(
    @Param('id') examId: string,
    @Body() dto: SubmitAttemptDto,
    @Req() req: any,
  ) {
    if (req.user?.role === 'STUDENT') {
      const uStudentId = req.user.studentId;
      const uId = req.user.id;
      if (dto.studentId !== uId && dto.studentId !== uStudentId) {
        throw new ForbiddenException('Siswa hanya berhak mengumpulkan lembar ujian miliknya sendiri.');
      }
    }
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.submitExamAttempt(examId, dto, ip);
  }

  /**
   * Autosave batch jawaban parsial offline-first dari Room SQLite Android (ST7-04).
   * Idempoten via header `Idempotency-Key` dan resolusi revisi server-authoritative per butir
   * (API_DESIGN.md §3.3, SECURITY_OFFLINE_DESIGN.md §3.3, Baseline D-13 / D-43).
   */
  @Post(':id/autosave')
  @Roles('STUDENT', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  async autosaveAnswers(
    @Param('id') examId: string,
    @Body() dto: AutosaveBatchDto,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Req() req: any,
  ) {
    if (req.user?.role === 'STUDENT') {
      const uStudentId = req.user.studentId;
      const uId = req.user.id;
      if (dto.student_id !== uId && dto.student_id !== uStudentId) {
        throw new ForbiddenException('Siswa hanya berhak menyimpan lembar jawaban miliknya sendiri.');
      }
    }
    return this.examsService.autosaveAnswers(examId, dto, idempotencyKey);
  }

  /**
   * Pelaporan peristiwa keamanan Kiosk Android secara idempoten & observasional (D-21, D-22, OQ-17)
   * Tidak pernah menggugurkan atau mendiskualifikasi lembar ujian siswa secara sepihak.
   */
  @Post(':id/security-events')
  @Roles('STUDENT', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  async reportSecurityEvent(
    @Param('id') examId: string,
    @Body() dto: ReportSecurityEventDto,
    @Req() req: any,
  ) {
    if (req.user?.role === 'STUDENT') {
      const uStudentId = req.user.studentId;
      const uId = req.user.id;
      if (dto.studentId !== uId && dto.studentId !== uStudentId) {
        throw new ForbiddenException(
          'Siswa hanya berhak melaporkan peristiwa pada sesi ujian miliknya sendiri.',
        );
      }
    }
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.reportSecurityEvent(examId, dto, ip);
  }

  /**
   * Mengambil daftar peristiwa keamanan ujian untuk pemantauan Guru/Pengawas & Admin (D-22)
   */
  @Get(':id/security-events')
  @Roles('TEACHER', 'ADMIN')
  async getSecurityEvents(
    @Param('id') examId: string,
    @Query('classGroupId') classGroupId?: string,
  ) {
    return this.examsService.getSecurityEvents(examId, classGroupId);
  }

  /**
   * Menghapus atau mengarsipkan paket ujian
   */
  @Delete(':id')
  @Roles('TEACHER', 'ADMIN')
  async deleteExam(@Param('id') id: string, @Req() req: any) {
    const actorId = req.user?.id;
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.examsService.deleteExam(id, actorId, ip);
  }
}
