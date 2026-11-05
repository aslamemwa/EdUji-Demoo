import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { BulkCreateStudentDto } from './dto/bulk-create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('admin/students')
export class StudentsAdminController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getAll(
    @Query('class_group_id') classGroupId?: string,
    @Query('search') search?: string,
    @Query('include_inactive') includeInactive?: string,
  ) {
    const isInactive = includeInactive === 'true' || includeInactive === '1';
    const data = await this.studentsService.getStudents({
      class_group_id: classGroupId,
      search,
      include_inactive: isInactive,
    });
    return {
      success: true,
      data,
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async create(@Body() dto: CreateStudentDto) {
    const data = await this.studentsService.createStudent(dto);
    return {
      success: true,
      data,
      message: 'Siswa berhasil ditambahkan.',
    };
  }

  @Post('bulk')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async createBulk(@Body() dto: BulkCreateStudentDto) {
    const data = await this.studentsService.bulkCreateStudents(dto);
    return {
      success: true,
      count: data.length,
      data,
      message: `${data.length} siswa berhasil ditambahkan.`,
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStudentDto,
  ) {
    const data = await this.studentsService.updateStudent(id, dto);
    return {
      success: true,
      data,
      message: 'Data siswa berhasil diperbarui.',
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.studentsService.deleteStudent(id);
  }
}
