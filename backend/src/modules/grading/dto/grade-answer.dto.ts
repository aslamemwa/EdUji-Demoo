import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class GradeAnswerDto {
  @IsNumber({}, { message: 'final_score harus berupa angka desimal atau integer.' })
  @Min(0, { message: 'final_score tidak boleh kurang dari 0.' })
  @IsNotEmpty({ message: 'final_score wajib diisi.' })
  final_score: number;

  @IsOptional()
  @IsString({ message: 'teacher_notes harus berupa string jika disediakan.' })
  teacher_notes?: string;
}
