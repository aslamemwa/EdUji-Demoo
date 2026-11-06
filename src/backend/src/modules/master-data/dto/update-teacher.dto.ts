import { IsBoolean, IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateTeacherDto {
  @IsOptional()
  @IsString({ message: 'Nama lengkap harus berupa teks.' })
  fullName?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Format email tidak valid.' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'Kata sandi harus berupa teks.' })
  @MinLength(6, { message: 'Kata sandi minimal 6 karakter.' })
  password?: string;

  @IsOptional()
  @IsBoolean({ message: 'Status keaktifan harus berupa boolean.' })
  isActive?: boolean;
}
