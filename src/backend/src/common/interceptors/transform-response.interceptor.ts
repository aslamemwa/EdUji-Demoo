import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ApiResponseEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

@Injectable()
export class TransformResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponseEnvelope<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponseEnvelope<T>> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse();
    const statusCode = response.statusCode;

    return next.handle().pipe(
      map((res) => {
        // Jika response sudah berbentuk amplop ApiResponseEnvelope, lewatkan saja
        if (res && typeof res === 'object' && 'success' in res && 'statusCode' in res) {
          return res;
        }

        let message = 'Operasi berhasil.';
        let data = res;

        // Jika response controller menyediakan pesan kustom: { message, ...data } atau { message, data }
        if (res && typeof res === 'object' && 'message' in res) {
          message = res.message;
          if ('data' in res) {
            data = res.data;
          } else {
            const { message: _, ...rest } = res;
            data = Object.keys(rest).length > 0 ? rest : null;
          }
        }

        return {
          success: true,
          statusCode,
          message,
          data,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}
