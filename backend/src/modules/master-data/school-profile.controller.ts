import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { MasterDataService } from './master-data.service';
import { UpdateSchoolProfileDto } from './dto/update-school-profile.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../auth/decorators/current-user.decorator';

@Controller('school-profile')
export class SchoolProfileController {
  constructor(private readonly masterDataService: MasterDataService) {}

  @Get()
  async getProfile() {
    const data = await this.masterDataService.getSchoolProfile();
    return {
      success: true,
      data,
    };
  }

  @Patch()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async updateProfile(
    @Body() dto: UpdateSchoolProfileDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const data = await this.masterDataService.updateSchoolProfile(dto, user?.id);
    return {
      success: true,
      data,
      message: 'Profil sekolah berhasil diperbarui.',
    };
  }
}
