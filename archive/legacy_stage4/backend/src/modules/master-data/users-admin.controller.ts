import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { MasterDataService } from './master-data.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class UsersAdminController {
  constructor(private readonly masterDataService: MasterDataService) {}

  @Get()
  async getAll() {
    const data = await this.masterDataService.getUsers();
    return {
      success: true,
      data,
    };
  }

  @Post()
  async create(@Body() dto: CreateUserDto) {
    const data = await this.masterDataService.createUser(dto);
    return {
      success: true,
      data,
      message: 'Pengguna staf berhasil dibuat.',
    };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    const data = await this.masterDataService.updateUser(id, dto);
    return {
      success: true,
      data,
      message: 'Data pengguna staf berhasil diperbarui.',
    };
  }
}
