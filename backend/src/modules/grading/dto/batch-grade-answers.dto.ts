import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class GradeItemDto {
  @IsUUID('4', { message: 'answer_id harus berupa format UUID v4 yang valid.' })
  @IsNotEmpty({ message: 'answer_id wajib diisi.' })
  answer_id: string;

  @IsNumber({}, { message: 'final_score harus berupa angka.' })
  @Min(0, { message: 'final_score tidak boleh kurang dari 0.' })
  @IsNotEmpty({ message: 'final_score wajib diisi.' })
  final_score: number;

  @IsOptional()
  @IsString({ message: 'teacher_notes harus berupa string jika disediakan.' })
  teacher_notes?: string;
}

export class BatchGradeAnswersDto {
  @IsArray({ message: 'grades harus berupa array butir penilaian.' })
  @ValidateNested({ each: true })
  @Type(() => GradeItemDto)
  grades: GradeItemDto[];
}
