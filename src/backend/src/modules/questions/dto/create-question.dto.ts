import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class QuestionOptionDto {
  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @IsString({ message: 'Konten opsi harus berupa teks.' })
  content?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string | null;

  @IsOptional()
  @IsNumber()
  imageWidthPct?: number;

  @IsOptional()
  @IsString()
  imageAlign?: string;

  @IsOptional()
  isCorrect?: boolean;
}

export class CreateQuestionDto {
  @IsOptional()
  @IsString({ message: 'subjectId harus berupa teks.' })
  subjectId?: string;

  @IsOptional()
  @IsString({ message: 'Nama mata pelajaran harus berupa teks.' })
  subject?: string;

  @IsOptional()
  @IsString({ message: 'Tipe soal harus berupa teks.' })
  questionType?: string;

  @IsOptional()
  @IsString({ message: 'Tipe soal harus berupa teks.' })
  type?: string;

  @IsOptional()
  @IsString({ message: 'Konten pertanyaan harus berupa teks.' })
  content?: string;

  @IsOptional()
  @IsString({ message: 'Konten pertanyaan harus berupa teks.' })
  text?: string;

  @IsOptional()
  @IsNumber({}, { message: 'Bobot nilai harus berupa angka.' })
  @Min(0.1, { message: 'Bobot nilai minimal 0.1.' })
  weight?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Poin nilai harus berupa angka.' })
  @Min(0.1, { message: 'Poin nilai minimal 0.1.' })
  points?: number;

  @IsOptional()
  @IsString({ message: 'Kunci jawaban harus berupa teks.' })
  answerKey?: string;

  @IsOptional()
  @IsArray({ message: 'Alternatif kunci harus berupa array.' })
  altKeys?: string[];

  @IsOptional()
  @IsArray({ message: 'Kunci jawaban multi-key harus berupa array.' })
  keys?: string[];

  @IsOptional()
  @IsArray({ message: 'Daftar pilihan jawaban harus berupa array.' })
  options?: any[];

  @IsOptional()
  @IsNumber()
  correctOptionIndex?: number;

  @IsOptional()
  correctBool?: boolean;

  @IsOptional()
  @IsString()
  rubric?: string;

  @IsOptional()
  @IsString()
  attachmentRef?: string;

  @IsOptional()
  @IsNumber()
  attachmentSizeBytes?: number;

  @IsOptional()
  @IsNumber()
  attachmentWidthPct?: number;

  @IsOptional()
  @IsString()
  attachmentAlign?: string;
}
