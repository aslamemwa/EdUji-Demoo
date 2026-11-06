import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyIdentityDto {
  @IsNotEmpty({ message: 'Rombongan belajar (classGroupId) wajib diisi.' })
  @IsString({ message: 'ID atau nama rombel harus berupa teks.' })
  classGroupId!: string;

  @IsNotEmpty({ message: 'SATU ID permanen siswa (studentId) wajib diisi.' })
  @IsString({ message: 'studentId harus berupa teks.' })
  studentId!: string;

  @IsNotEmpty({ message: 'Nama lengkap siswa wajib diisi.' })
  @IsString({ message: 'Nama lengkap harus berupa teks.' })
  fullName!: string;
}
