import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { MasterDataService } from './master-data.service';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('subjects')
export class SubjectsController {
  constructor(private readonly masterDataService: MasterDataService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getAll() {
    const data = await this.masterDataService.getSubjects();
    return {
      success: true,
      data,
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async create(@Body() dto: CreateSubjectDto) {
    const data = await this.masterDataService.createSubject(dto);
    return {
      success: true,
      data,
      message: 'Mata pelajaran berhasil dibuat.',
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSubjectDto,
  ) {
    const data = await this.masterDataService.updateSubject(id, dto);
    return {
      success: true,
      data,
      message: 'Mata pelajaran berhasil diperbarui.',
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.masterDataService.deleteSubject(id);
  }
}
