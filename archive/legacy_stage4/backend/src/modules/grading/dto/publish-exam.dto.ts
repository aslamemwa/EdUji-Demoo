import { IsOptional, IsUUID } from 'class-validator';

export class PublishExamDto {
  @IsOptional()
  @IsUUID('4', { message: 'class_group_id harus berupa format UUID v4 yang valid jika disediakan.' })
  class_group_id?: string;
}
