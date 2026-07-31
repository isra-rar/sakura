import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message = this.resolveMessage(exception, statusCode);

    response.status(statusCode).json({
      success: false,
      statusCode,
      message,
    });
  }

  private resolveMessage(exception: unknown, statusCode: number): string {
    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      const rawMessage =
        typeof body === 'string'
          ? body
          : ((body as { message?: string | string[] }).message ??
            exception.message);
      return Array.isArray(rawMessage) ? rawMessage.join(' ') : rawMessage;
    }

    return statusCode === HttpStatus.INTERNAL_SERVER_ERROR
      ? 'Ocorreu um erro interno. Tente novamente mais tarde.'
      : 'Não foi possível completar a ação.';
  }
}
