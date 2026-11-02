import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { StudentJwtPayload } from '../../students/guards/student-auth.guard';

export const CurrentStudent = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): StudentJwtPayload => {
    const request = ctx.switchToHttp().getRequest();
    return request.student;
  },
);
