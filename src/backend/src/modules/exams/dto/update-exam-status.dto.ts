import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class UpdateExamStatusDto {
  @IsNotEmpty({ message: 'Status siklus hidup ujian wajib diisi.' })
  @IsString()
  @IsIn(['DRAFT', 'PUBLISHED', 'ACTIVE', 'CLOSED', 'READY'], {
    message: 'Status ujian harus salah satu dari: DRAFT, PUBLISHED, ACTIVE, CLOSED (D-14).',
  })
  status!: string;
}
