import {
  IsArray,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class QuestionOptionDto {
  @IsNotEmpty()
  @IsString()
  option_label: string;

  @IsNotEmpty()
  @IsString()
  content: string;

  @IsOptional()
  is_correct?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  display_order?: number;
}

export class CreateQuestionDto {
  @IsNotEmpty()
  @IsUUID()
  subject_id: string;

  @IsNotEmpty()
  @IsIn(['MULTIPLE_CHOICE', 'TRUE_FALSE', 'SHORT_ANSWER', 'ESSAY'])
  question_type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'ESSAY';

  @IsNotEmpty()
  @IsString()
  content: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  weight?: number;

  @IsOptional()
  @IsString()
  answer_key?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  alt_keys?: string[];

  @IsOptional()
  @IsString()
  attachment_ref?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionOptionDto)
  options?: QuestionOptionDto[];
}
