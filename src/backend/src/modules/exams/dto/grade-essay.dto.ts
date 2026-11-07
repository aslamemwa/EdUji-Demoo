import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class GradeEssayDto {
  @IsNotEmpty({ message: 'attemptId wajib disertakan.' })
  @IsString()
  attemptId!: string;

  @IsNotEmpty({ message: 'questionId wajib disertakan.' })
  @IsString()
  questionId!: string;

  @IsNotEmpty({ message: 'score wajib disertakan.' })
  @IsNumber({}, { message: 'score harus berupa angka numerik.' })
  @Min(0, { message: 'score minimal bernilai 0.' })
  score!: number;

  @IsOptional()
  @IsString()
  teacherNotes?: string;
}
