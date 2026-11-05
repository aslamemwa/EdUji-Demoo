import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AttemptJwtPayload } from '../guards/attempt-auth.guard';

export const CurrentAttempt = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): AttemptJwtPayload => {
    const request = ctx.switchToHttp().getRequest();
    return request.attempt;
  },
);
