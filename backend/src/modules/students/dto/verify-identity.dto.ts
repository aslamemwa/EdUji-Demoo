import { IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';

export class VerifyIdentityDto {
  @IsNotEmpty({ message: 'class_group_id is required' })
  @IsUUID('all', { message: 'class_group_id must be a valid UUID' })
  class_group_id!: string;

  @IsNotEmpty({ message: 'student_id is required' })
  @IsString()
  @MaxLength(50)
  student_id!: string;

  @IsNotEmpty({ message: 'full_name is required' })
  @IsString()
  @MaxLength(100)
  full_name!: string;
}
