import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class AddExamQuestionDto {
  @IsNotEmpty({ message: 'questionId butir soal wajib disertakan.' })
  @IsString({ message: 'questionId harus berupa teks UUID.' })
  questionId!: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  displayOrder?: number;

  @IsOptional()
  @IsNumber()
  @Min(0.1)
  weightOverride?: number;
}
