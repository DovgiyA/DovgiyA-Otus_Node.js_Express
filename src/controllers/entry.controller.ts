import { NextFunction, Request, Response } from 'express';
import * as entryService from '../services/entry.service';
import { CreateEntryInput, ListQueryInput, UpdateEntryInput } from '../schemas/entry.zod';

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const entry = await entryService.createEntry(req.body as CreateEntryInput);
    res.status(201).json(entry);
  } catch (error) {
    next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await entryService.listEntries(req.query as unknown as ListQueryInput);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const entry = await entryService.getEntryById(req.params.id as string);
    res.json(entry);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const entry = await entryService.updateEntry(
      req.params.id as string,
      req.body as UpdateEntryInput,
    );
    res.json(entry);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await entryService.softDeleteEntry(req.params.id as string);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
