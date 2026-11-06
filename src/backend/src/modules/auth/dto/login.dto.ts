import { IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsOptional()
  @IsString({ message: 'Username harus berupa teks.' })
  username?: string;

  @IsOptional()
  @IsString({ message: 'Email harus berupa teks.' })
  email?: string;

  @IsNotEmpty({ message: 'Kata sandi wajib diisi.' })
  @IsString({ message: 'Kata sandi harus berupa teks.' })
  @MinLength(6, { message: 'Kata sandi minimal 6 karakter.' })
  password!: string;
}
