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
import { CreateClassGroupDto } from './dto/create-class-group.dto';
import { UpdateClassGroupDto } from './dto/update-class-group.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('classes')
export class ClassGroupsController {
  constructor(private readonly masterDataService: MasterDataService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getAll() {
    const data = await this.masterDataService.getClassGroups();
    return {
      success: true,
      data,
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getById(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.masterDataService.getClassGroupById(id);
    return {
      success: true,
      data,
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async create(@Body() dto: CreateClassGroupDto) {
    const data = await this.masterDataService.createClassGroup(dto);
    return {
      success: true,
      data,
      message: 'Kelas berhasil dibuat.',
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateClassGroupDto,
  ) {
    const data = await this.masterDataService.updateClassGroup(id, dto);
    return {
      success: true,
      data,
      message: 'Kelas berhasil diperbarui.',
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.masterDataService.deleteClassGroup(id);
  }
}
