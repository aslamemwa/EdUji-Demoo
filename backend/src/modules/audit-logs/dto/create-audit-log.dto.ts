import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateAuditLogDto {
  @IsString()
  @IsNotEmpty()
  action: string;

  @IsString()
  @IsNotEmpty()
  entity_type: string;

  @IsUUID()
  @IsOptional()
  entity_id?: string;

  @IsString()
  @IsOptional()
  reason?: string;

  @IsOptional()
  payload_before?: Record<string, any>;

  @IsOptional()
  payload_after?: Record<string, any>;

  @IsString()
  @IsOptional()
  ip_address?: string;
}
