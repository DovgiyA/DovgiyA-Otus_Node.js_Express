import { NextFunction, Request, Response } from 'express';
import * as statsService from '../services/stats.service';

export async function getStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const stats = await statsService.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}
