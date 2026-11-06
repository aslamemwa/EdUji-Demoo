import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateSettingsDto {
  @IsOptional()
  @IsString({ message: 'Nama sekolah harus berupa teks.' })
  schoolName?: string;

  @IsOptional()
  @IsString({ message: 'Zona waktu harus berupa teks.' })
  timezone?: string;

  @IsOptional()
  @IsString({ message: 'Jam penguncian operasional harus berupa format TIME (HH:MM:SS).' })
  lockTime?: string;

  @IsOptional()
  @IsBoolean({ message: 'Penutupan darurat harus berupa boolean.' })
  isManuallyClosed?: boolean;
}
