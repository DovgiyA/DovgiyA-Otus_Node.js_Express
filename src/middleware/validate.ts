import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { AppError } from '../utils/errors';

type RequestPart = 'body' | 'query' | 'params';

function validate(part: RequestPart, schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);

    if (!result.success) {
      next(
        new AppError(400, 'Validation failed', 'VALIDATION_ERROR', result.error.flatten()),
      );
      return;
    }

    req[part] = result.data;
    next();
  };
}

export const validateBody = (schema: ZodSchema) => validate('body', schema);
export const validateQuery = (schema: ZodSchema) => validate('query', schema);
export const validateParams = (schema: ZodSchema) => validate('params', schema);
