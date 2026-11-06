import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateTeacherDto {
  @IsOptional()
  @IsString({ message: 'Nama lengkap harus berupa teks.' })
  fullName?: string;

  @IsOptional()
  @IsString({ message: 'Nama lengkap harus berupa teks.' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'Username harus berupa teks.' })
  @MinLength(3, { message: 'Username minimal 3 karakter.' })
  username?: string;

  @IsNotEmpty({ message: 'Email guru wajib diisi.' })
  @IsEmail({}, { message: 'Format email tidak valid.' })
  email!: string;

  @IsOptional()
  @IsString({ message: 'Kata sandi harus berupa teks.' })
  @MinLength(6, { message: 'Kata sandi minimal 6 karakter.' })
  password?: string;
}
