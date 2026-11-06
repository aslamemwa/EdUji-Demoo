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
} from '@nestjs/common';
import { Request } from 'express';
import { MasterDataService } from './master-data.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { BulkCreateStudentsDto } from './dto/bulk-create-students.dto';
import { CopyRosterDto } from './dto/copy-roster.dto';
import { MoveStudentsDto } from './dto/move-students.dto';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Controller('master-data')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MasterDataController {
  constructor(private readonly masterDataService: MasterDataService) {}

  // ==========================================================================
  // 1. MANAJEMEN AKUN GURU (ADMIN ONLY — D-67)
  // ==========================================================================

  @Roles('ADMIN')
  @Get('teachers')
  async getTeachers() {
    return this.masterDataService.getTeachers();
  }

  @Roles('ADMIN')
  @Post('teachers')
  async createTeacher(
    @Body() dto: CreateTeacherDto,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.createTeacher(dto, actorId, ip);
  }

  @Roles('ADMIN')
  @Patch('teachers/:id')
  async updateTeacher(
    @Param('id') id: string,
    @Body() dto: UpdateTeacherDto,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.updateTeacher(id, dto, actorId, ip);
  }

  @Roles('ADMIN')
  @Delete('teachers/:id')
  async deleteTeacher(
    @Param('id') id: string,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.deleteTeacher(id, actorId, ip);
  }

  @Roles('ADMIN')
  @Post('teachers/:id/reset-password')
  async resetTeacherPassword(
    @Param('id') id: string,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.resetTeacherPassword(id, actorId, ip);
  }

  // ==========================================================================
  // 2. MANAJEMEN ROMBEL KELAS (D-70)
  // ==========================================================================

  @Public()
  @Get('classes')
  async getClasses() {
    return this.masterDataService.getClasses();
  }

  @Roles('ADMIN')
  @Post('classes')
  async createClass(
    @Body('name') name: string,
    @Body('gradeLevel') gradeLevel: number,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.createClass(name, Number(gradeLevel), actorId, ip);
  }

  // ==========================================================================
  // 3. MANAJEMEN DATA SISWA (ADMIN ONLY — D-58, D-62, D-51)
  // ==========================================================================

  @Roles('ADMIN', 'TEACHER')
  @Get('students')
  async getStudents(
    @Query('classGroupId') classGroupId?: string,
    @Query('search') search?: string,
    @Query('isActive') isActive?: string,
  ) {
    const activeBool = isActive !== undefined ? isActive === 'true' : undefined;
    return this.masterDataService.getStudents(classGroupId, search, activeBool);
  }

  @Roles('ADMIN')
  @Post('students')
  async createStudent(
    @Body() dto: CreateStudentDto,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.createStudent(dto, actorId, ip);
  }

  @Roles('ADMIN')
  @Post('students/bulk')
  async bulkCreateStudents(
    @Body() dto: BulkCreateStudentsDto,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.bulkCreateStudents(dto.students, actorId, ip);
  }

  @Roles('ADMIN')
  @Post('students/copy-roster')
  async copyRoster(
    @Body() dto: CopyRosterDto,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.copyRoster(dto, actorId, ip);
  }

  @Roles('ADMIN')
  @Post('students/move')
  async moveStudents(
    @Body() dto: MoveStudentsDto,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.moveStudents(dto, actorId, ip);
  }

  @Roles('ADMIN')
  @Patch('students/:id')
  async updateStudent(
    @Param('id') id: string,
    @Body() dto: UpdateStudentDto,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.updateStudent(id, dto, actorId, ip);
  }

  @Roles('ADMIN')
  @Delete('students/:id')
  async deleteStudent(
    @Param('id') id: string,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.deleteStudent(id, actorId, ip);
  }

  // ==========================================================================
  // 4. MANAJEMEN MATA PELAJARAN
  // ==========================================================================

  @Roles('ADMIN', 'TEACHER')
  @Get('subjects')
  async getSubjects() {
    return this.masterDataService.getSubjects();
  }

  @Roles('ADMIN')
  @Post('subjects')
  async createSubject(
    @Body() dto: CreateSubjectDto,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.createSubject(dto, actorId, ip);
  }

  // ==========================================================================
  // 5. MANAJEMEN PENGATURAN SEKOLAH & SESI (W20 — D-61, D-69)
  // ==========================================================================

  @Roles('ADMIN', 'TEACHER')
  @Get('settings')
  async getSettings() {
    return this.masterDataService.getSettings();
  }

  @Public()
  @Get('school-profile')
  async getSchoolProfile() {
    return this.masterDataService.getSettings();
  }

  @Roles('ADMIN')
  @Patch('school-profile')
  @Put('school-profile')
  async updateSchoolProfile(
    @Body() dto: UpdateSettingsDto,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.updateSettings(dto, actorId, ip);
  }

  @Roles('ADMIN')
  @Patch('settings')
  @Put('settings')
  async updateSettings(
    @Body() dto: UpdateSettingsDto,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.masterDataService.updateSettings(dto, actorId, ip);
  }
}
