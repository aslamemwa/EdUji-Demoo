import { IsEmail, IsIn, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  username: string;

  @IsNotEmpty()
  @IsEmail()
  @MaxLength(100)
  email: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  full_name: string;

  @IsNotEmpty()
  @IsIn(['ADMIN', 'TEACHER'])
  role: 'ADMIN' | 'TEACHER';

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;
}
