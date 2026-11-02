import { IsNotEmpty, IsUUID } from 'class-validator';

export class ResumeAttemptDto {
  @IsUUID('4', { message: 'device_session_id harus berupa format UUID v4 yang valid.' })
  @IsNotEmpty({ message: 'device_session_id wajib diisi.' })
  device_session_id: string;
}
