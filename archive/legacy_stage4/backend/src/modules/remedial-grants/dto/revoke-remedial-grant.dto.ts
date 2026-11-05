import { IsOptional, IsString } from 'class-validator';

export class RevokeRemedialGrantDto {
  @IsOptional()
  @IsString()
  note?: string;
}
