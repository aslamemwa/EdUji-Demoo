import { IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  username?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  usernameOrEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  identifier?: string;

  @IsNotEmpty({ message: 'Password is required' })
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  @MaxLength(100)
  password!: string;

  get resolvedIdentifier(): string {
    const id = this.username || this.usernameOrEmail || this.identifier;
    return id ? id.trim() : '';
  }
}
