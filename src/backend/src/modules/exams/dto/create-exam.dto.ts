import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ExamSettingsDto {
  @IsOptional()
  @IsBoolean()
  shuffleQ?: boolean = false;

  @IsOptional()
  @IsBoolean()
  shuffleOpt?: boolean = false;
}

export class CreateExamDto {
  @IsNotEmpty({ message: 'Judul paket ujian wajib diisi.' })
  @IsString({ message: 'Judul paket ujian harus berupa teks.' })
  title!: string;

  @IsOptional()
  @IsString({ message: 'subjectId harus berupa teks UUID atau nama mapel.' })
  subjectId?: string;

  @IsOptional()
  @IsString({ message: 'subject harus berupa teks nama mata pelajaran.' })
  subject?: string;

  @IsOptional()
  @IsInt({ message: 'Durasi ujian harus berupa bilangan bulat menit.' })
  @Min(1, { message: 'Durasi ujian minimal 1 menit.' })
  durationMinutes?: number = 60;

  @IsOptional()
  @IsInt({ message: 'Toleransi keterlambatan harus berupa menit.' })
  @Min(0, { message: 'Toleransi keterlambatan minimal 0 menit.' })
  lateToleranceMinutes?: number = 15;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ExamSettingsDto)
  settings?: ExamSettingsDto;

  @IsOptional()
  @IsArray({ message: 'Daftar rombel kelas harus berupa array.' })
  classes?: string[];

  @IsOptional()
  @IsArray({ message: 'Daftar ID butir soal harus berupa array.' })
  questionIds?: string[];
}
