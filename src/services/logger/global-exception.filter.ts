import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import colors from 'colors';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  private printErrorBanner(status: number, message: string): void {
    try {
      const statusText = this.getStatusText(status);
      const statusColor = this.getStatusColor(status);
      const timestamp = new Date().toLocaleString();

      console.log();
      console.log(
        colors.red(
          '╔══════════════════════════════════════════════════════════════════════════════╗',
        ),
      );
      console.log(
        colors.red(
          '║                            🚨 EXCEPTION OCCURRED 🚨                        ║',
        ),
      );
      console.log(
        colors.red(
          '╠══════════════════════════════════════════════════════════════════════════════╣',
        ),
      );
      console.log(
        colors.red(
          `║  Status: ${statusColor(status.toString())} ${statusColor(statusText.padEnd(20))} ║`,
        ),
      );
      console.log(
        colors.red(`║  Message: ${colors.white(message.padEnd(50))} ║`),
      );
      console.log(
        colors.red(`║  Time: ${colors.white(timestamp.padEnd(50))} ║`),
      );
      console.log(
        colors.red(
          '╚══════════════════════════════════════════════════════════════════════════════╝',
        ),
      );
      console.log();
    } catch (error) {
      console.log(`Error printing banner: ${error}`);
    }
  }

  private printRequestDetails(request: Request): void {
    try {
      console.log(colors.yellow('📋 REQUEST DETAILS'));
      console.log(
        colors.yellow(
          '══════════════════════════════════════════════════════════════════════════════',
        ),
      );
      console.log(
        colors.cyan(`📍 URL: ${colors.white(request.url || 'Unknown')}`),
      );
      console.log(
        colors.cyan(`🔧 Method: ${colors.white(request.method || 'Unknown')}`),
      );
      console.log(
        colors.cyan(
          `🌐 IP: ${colors.white(request.ip || request.connection?.remoteAddress || 'Unknown')}`,
        ),
      );
      console.log(
        colors.cyan(
          `👤 User Agent: ${colors.white(request.get('User-Agent') || 'Unknown')}`,
        ),
      );

      // Safely log request body
      try {
        if (request.body && Object.keys(request.body).length > 0) {
          const sanitizedBody = this.sanitizeSensitiveData(request.body);
          console.log(
            colors.cyan(
              `📦 Body: ${colors.white(JSON.stringify(sanitizedBody, null, 2))}`,
            ),
          );
        } else {
          console.log(
            colors.cyan(`📦 Body: ${colors.gray('No body or empty')}`),
          );
        }
      } catch (bodyError) {
        console.log(
          colors.cyan(`📦 Body: ${colors.red('Error parsing body')}`),
        );
      }

      // Log headers (excluding sensitive ones)
      if (request.headers && Object.keys(request.headers).length > 0) {
        const sanitizedHeaders = this.sanitizeHeaders(request.headers);
        console.log(
          colors.cyan(
            `📋 Headers: ${colors.white(JSON.stringify(sanitizedHeaders, null, 2))}`,
          ),
        );
      }

      console.log(
        colors.yellow(
          '══════════════════════════════════════════════════════════════════════════════',
        ),
      );
      console.log();
    } catch (error) {
      console.log(`Error printing request details: ${error}`);
    }
  }

  private printErrorDetails(exception: unknown): void {
    try {
      console.log(colors.magenta('🔍 ERROR DETAILS'));
      console.log(
        colors.magenta(
          '══════════════════════════════════════════════════════════════════════════════',
        ),
      );

      if (exception instanceof HttpException) {
        const response = exception.getResponse();
        console.log(
          colors.cyan(`🏷️  Exception Type: ${colors.white('HttpException')}`),
        );
        console.log(
          colors.cyan(
            `📊 Response: ${colors.white(JSON.stringify(response, null, 2))}`,
          ),
        );
      } else if (exception instanceof Error) {
        console.log(
          colors.cyan(`🏷️  Exception Type: ${colors.white('Error')}`),
        );
        console.log(colors.cyan(`📝 Name: ${colors.white(exception.name)}`));
        console.log(
          colors.cyan(`💬 Message: ${colors.white(exception.message)}`),
        );

        // Print stack trace in a formatted way
        if (exception.stack) {
          console.log(colors.cyan(`📚 Stack Trace:`));
          const stackLines = exception.stack.split('\n').slice(1, 11); // Show first 10 lines
          stackLines.forEach((line, index) => {
            const color = index < 3 ? colors.red : colors.gray;
            console.log(color(`   ${line.trim()}`));
          });
          if (exception.stack.split('\n').length > 11) {
            console.log(
              colors.gray(
                `   ... and ${exception.stack.split('\n').length - 11} more lines`,
              ),
            );
          }
        }
      } else {
        console.log(
          colors.cyan(`🏷️  Exception Type: ${colors.white('Unknown')}`),
        );
        console.log(
          colors.cyan(`📝 Value: ${colors.white(String(exception))}`),
        );
      }

      console.log(
        colors.magenta(
          '══════════════════════════════════════════════════════════════════════════════',
        ),
      );
      console.log();
    } catch (error) {
      console.log(`Error printing error details: ${error}`);
    }
  }

  private printErrorSummary(
    status: number,
    message: string,
    url: string,
  ): void {
    try {
      console.log(colors.blue('📊 SUMMARY'));
      console.log(
        colors.blue(
          '══════════════════════════════════════════════════════════════════════════════',
        ),
      );
      console.log(
        colors.cyan(`📊 Status Code: ${colors.white(status.toString())}`),
      );
      console.log(colors.cyan(`📝 Message: ${colors.white(message)}`));
      console.log(colors.cyan(`📍 URL: ${colors.white(url || 'Unknown')}`));
      console.log(
        colors.blue(
          '══════════════════════════════════════════════════════════════════════════════',
        ),
      );
      console.log();
    } catch (error) {
      console.log(`Error printing error summary: ${error}`);
    }
  }

  private printResponseDetails(status: number, responseData: any): void {
    try {
      console.log(colors.green('📤 RESPONSE SENT'));
      console.log(
        colors.green(
          '══════════════════════════════════════════════════════════════════════════════',
        ),
      );
      console.log(
        colors.cyan(`📊 Status Code: ${colors.white(status.toString())}`),
      );
      console.log(
        colors.cyan(
          `📦 Response Data: ${colors.white(JSON.stringify(responseData, null, 2))}`,
        ),
      );
      console.log(
        colors.cyan(`⏰ Timestamp: ${colors.white(new Date().toISOString())}`),
      );
      console.log(
        colors.green(
          '══════════════════════════════════════════════════════════════════════════════',
        ),
      );
      console.log();
    } catch (error) {
      console.log(`Error printing response details: ${error}`);
    }
  }

  private getStatusText(status: number): string {
    const statusMap: { [key: number]: string } = {
      400: 'Bad Request',
      401: 'Unauthorized',
      403: 'Forbidden',
      404: 'Not Found',
      409: 'Conflict',
      422: 'Unprocessable Entity',
      429: 'Too Many Requests',
      500: 'Internal Server Error',
      502: 'Bad Gateway',
      503: 'Service Unavailable',
      504: 'Gateway Timeout',
    };
    return statusMap[status] || 'Unknown Status';
  }

  private getStatusColor(status: number): (text: string) => string {
    if (status >= 500) return colors.red;
    if (status >= 400) return colors.yellow;
    if (status >= 300) return colors.blue;
    if (status >= 200) return colors.green;
    return colors.white;
  }

  private sanitizeSensitiveData(data: any): any {
    try {
      if (typeof data === 'object' && data !== null) {
        const sensitiveFields = [
          'password',
          'token',
          'secret',
          'key',
          'authorization',
          'cookie',
        ];
        const sanitized = { ...data };

        sensitiveFields.forEach((field) => {
          if (sanitized[field]) {
            sanitized[field] = '***REDACTED***';
          }
        });

        return sanitized;
      }
      return data;
    } catch (error) {
      return { error: 'Error sanitizing data', originalData: String(data) };
    }
  }

  private sanitizeHeaders(headers: any): any {
    try {
      if (!headers || typeof headers !== 'object') {
        return { error: 'Invalid headers object' };
      }

      const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key'];
      const sanitized = { ...headers };

      sensitiveHeaders.forEach((header) => {
        if (sanitized[header]) {
          sanitized[header] = '***REDACTED***';
        }
      });

      return sanitized;
    } catch (error) {
      return {
        error: 'Error sanitizing headers',
        originalHeaders: String(headers),
      };
    }
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    try {
      const ctx = host.switchToHttp();
      const response = ctx.getResponse<Response>();
      const request = ctx.getRequest<Request>();

      // Validate context objects
      if (!ctx || !response || !request) {
        console.log(colors.red('❌ Invalid context in GlobalExceptionFilter'));
        return;
      }

      let status = HttpStatus.INTERNAL_SERVER_ERROR;
      let message = 'Internal server error';

      // Safely determine status and message
      try {
        if (exception instanceof HttpException) {
          status = exception.getStatus();
          message = exception.message;
        } else if (exception instanceof Error) {
          message = exception.message;
        } else if (typeof exception === 'string') {
          message = exception;
        }
      } catch (error) {
        console.log(
          colors.red(`❌ Error determining exception details: ${error}`),
        );
        status = HttpStatus.INTERNAL_SERVER_ERROR;
        message = 'Internal server error';
      }

      // Print beautiful error UI
      this.printErrorBanner(status, message);
      this.printRequestDetails(request);
      this.printErrorDetails(exception);

      // Print summary
      this.printErrorSummary(status, message, request.url);

      // Prepare response data
      const responseData = {
        statusCode: status,
        timestamp: new Date().toISOString(),
        path: request.url || 'Unknown',
        message: message,
        error: this.getStatusText(status),
      };

      // Send response only if headers haven't been sent
      try {
        if (!response.headersSent) {
          response.status(status).json(responseData);
          this.printResponseDetails(status, responseData);
        } else {
          console.log(
            colors.yellow(
              '⚠️  Headers already sent, cannot send error response',
            ),
          );
        }
      } catch (responseError) {
        console.log(colors.red(`❌ Error sending response: ${responseError}`));
      }
    } catch (filterError) {
      // Fallback error handling to prevent crashes
      console.log(
        colors.red(
          `❌ Critical error in GlobalExceptionFilter: ${filterError}`,
        ),
      );

      try {
        // Attempt to send a basic error response
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        if (response && !response.headersSent) {
          response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            message: 'Internal server error in exception filter',
            timestamp: new Date().toISOString(),
          });
        }
      } catch (fallbackError) {
        console.log(
          colors.red(`❌ Fallback error handling failed: ${fallbackError}`),
        );
      }
    }
  }
}
