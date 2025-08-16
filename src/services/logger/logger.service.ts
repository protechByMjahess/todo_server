import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import colors from 'colors';

@Injectable()
export class LoggerService implements NestMiddleware {
  private debugMode = { logs: true };

  private logger = {
    green: ({
      status,
      message,
      url,
      body,
      method,
    }: {
      status: string;
      message: string;
      url: string;
      body: string;
      method: string;
    }) => {
      try {
        console.log();
        console.log(colors.green(`Success (Status Code: ${status}) `));
        console.log(
          colors.green(`===============================================`),
        );
        console.log(
          colors.green(`Response URL: ${url} (Request Method: ${method}) `),
        );
        console.log(
          colors.green(`===============================================`),
        );
        console.log();
        console.log(colors.green(`Response Body: ${message}`));
        console.log(
          colors.green(`===============================================`),
        );
      } catch (error) {
        console.log('Logger error in green method:', error);
      }
    },
    red: ({
      status,
      message,
      url,
      body,
      method,
    }: {
      status: string;
      message: string;
      url: string;
      body: string;
      method: string;
    }) => {
      try {
        console.log();
        console.log(colors.red(`Error (Status Code: ${status}) `));
        console.log(
          colors.red(`===============================================`),
        );
        console.log(
          colors.red(`Response URL: ${url} (Request Method: ${method}) `),
        );
        console.log(
          colors.red(`===============================================`),
        );
        console.log();
        console.log(colors.red(`Response Body: ${message}`));
        console.log(
          colors.red(`===============================================`),
        );
      } catch (error) {
        console.log('Logger error in red method:', error);
      }
    },
  };

  use(req: Request, res: Response, next: NextFunction) {
    try {
      // Validate request and response objects
      if (!req || !res || !next) {
        console.log('Logger middleware: Invalid parameters provided');
        return next();
      }

      // Validate request object properties
      if (!req.originalUrl || !req.method) {
        console.log(
          'Logger middleware: Request missing required properties (originalUrl or method)',
        );
        return next();
      }

      // Request logging
      this.requestLogger(req, res, next);

      // Response logging
      this.responseLogger(req, res, next);

      next();
    } catch (error) {
      console.log('Logger middleware error:', error);
      // Always call next to prevent blocking the request
      next();
    }
  }

  private requestLogger = (req: Request, res: Response, next: NextFunction) => {
    try {
      const isLoggingEnabled = process.env.ENABLE_LOGGING === 'true';

      if (isLoggingEnabled && req && req.originalUrl && req.method) {
        console.log();
        console.log(colors.blue(`New Request`));
        console.log(
          colors.blue(`===============================================`),
        );
        console.log(
          colors.blue(
            `Request URL: ${req.originalUrl} (Request Method: ${req.method}) `,
          ),
        );
        console.log(
          colors.blue(`===============================================`),
        );
        console.log();

        // Safely stringify request body with better error handling
        let requestBody: string;
        try {
          if (req.body && Object.keys(req.body).length > 0) {
            requestBody = JSON.stringify(req.body, null, 2);
          } else if (req.body === null || req.body === undefined) {
            requestBody = 'No body (body parser may not be configured)';
          } else {
            requestBody = 'Empty body object';
          }
        } catch (parseError) {
          requestBody = `Error parsing body: ${parseError.message}`;
        }

        console.log(colors.blue(`Request Body: ${requestBody}`));
        console.log(
          colors.blue(`===============================================`),
        );

        // Log headers for debugging
        if (req.headers['content-type']) {
          console.log(
            colors.blue(`Content-Type: ${req.headers['content-type']}`),
          );
          console.log(
            colors.blue(`===============================================`),
          );
        }
      }
    } catch (error) {
      console.log('Request logger error:', error);
    }
  };

  private responseLogger = (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!res || typeof res.send !== 'function') {
        console.log('Response logger: Invalid response object');
        return;
      }

      const oldSend = res.send.bind(res);

      res.send = (data: any) => {
        try {
          let parsedData;
          let logMessage;

          // Try to parse JSON data
          if (typeof data === 'string') {
            try {
              parsedData = JSON.parse(data);
              logMessage = JSON.stringify(parsedData, null, 2);
            } catch {
              logMessage = data;
            }
          } else {
            parsedData = data;
            logMessage = JSON.stringify(data, null, 2);
          }

          // Handle sensitive fields
          if (parsedData && typeof parsedData === 'object') {
            const sensitiveFields = ['datatohide', 'password', 'token'];
            sensitiveFields.forEach((field) => {
              if (parsedData[field]) {
                parsedData[field] = '... :)';
              }
            });
            logMessage = JSON.stringify(parsedData, null, 2);
          }

          // Determine log color based on status code
          const logMark =
            res.statusCode >= 200 && res.statusCode < 300 ? 'green' : 'red';

          if (this.debugMode.logs) {
            this.logger[logMark]({
              status: res.statusCode.toString(),
              message: logMessage,
              url: req.originalUrl || 'Unknown URL',
              body: req.body ? JSON.stringify(req.body, null, 2) : 'No body',
              method: req.method || 'Unknown Method',
            });
          }
        } catch (error) {
          console.log('Response logger processing error:', error);
        }

        // Always call the original send method
        return oldSend(data);
      };
    } catch (error) {
      console.log('Response logger error:', error);
    }
  };
}
