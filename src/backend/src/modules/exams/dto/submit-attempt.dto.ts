import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AnswerItemDto {
  @IsNotEmpty({ message: 'questionId jawaban wajib disertakan.' })
  @IsString()
  questionId!: string;

  @IsOptional()
  @IsString()
  answerValue?: string | null;

  @IsOptional()
  @IsString()
  clientRecordedAt?: string;
}

export class SubmitAttemptDto {
  @IsNotEmpty({ message: 'studentId wajib disertakan.' })
  @IsString()
  studentId!: string;

  @IsOptional()
  @IsString()
  classGroupId?: string;

  @IsOptional()
  @IsNumber()
  attemptNumber?: number = 1;

  @IsOptional()
  @IsString()
  startedAt?: string;

  @IsOptional()
  @IsString()
  submittedAt?: string;

  @IsArray({ message: 'answers harus berupa array lembar jawaban butir soal.' })
  @ValidateNested({ each: true })
  @Type(() => AnswerItemDto)
  answers!: AnswerItemDto[];
}
