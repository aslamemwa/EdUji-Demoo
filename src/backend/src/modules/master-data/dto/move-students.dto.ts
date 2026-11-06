import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class MoveStudentsDto {
  @IsNotEmpty({ message: 'Daftar ID siswa wajib diisi.' })
  @IsArray({ message: 'Daftar ID siswa harus berupa array.' })
  studentUids!: string[];

  @IsNotEmpty({ message: 'Rombel tujuan wajib diisi.' })
  @IsString({ message: 'Rombel tujuan harus berupa ID atau nama rombel.' })
  targetClassGroupId!: string;
}
