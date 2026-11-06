import { IsNotEmpty, IsString } from 'class-validator';

export class CreateSubjectDto {
  @IsNotEmpty({ message: 'Nama mata pelajaran wajib diisi.' })
  @IsString({ message: 'Nama mata pelajaran harus berupa teks.' })
  name!: string;
}
