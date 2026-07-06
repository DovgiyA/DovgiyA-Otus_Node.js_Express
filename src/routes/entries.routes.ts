import { Router } from 'express';
import * as entryController from '../controllers/entry.controller';
import {
  createEntrySchema,
  entryIdParamsSchema,
  listQuerySchema,
  updateEntrySchema,
} from '../schemas/entry.zod';
import { validateBody, validateParams, validateQuery } from '../middleware/validate';

const router = Router();

router.post('/', validateBody(createEntrySchema), entryController.create);
router.get('/', validateQuery(listQuerySchema), entryController.list);
router.get('/:id', validateParams(entryIdParamsSchema), entryController.getById);
router.patch(
  '/:id',
  validateParams(entryIdParamsSchema),
  validateBody(updateEntrySchema),
  entryController.update,
);
router.delete('/:id', validateParams(entryIdParamsSchema), entryController.remove);

export default router;
