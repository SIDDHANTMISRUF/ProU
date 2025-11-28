import { z } from 'zod';

export const validateRequest = (schema) => {
  return (req, res, next) => {
    const validation = schema.safeParse(req.body);
    
    if (!validation.success) {
      const error = new Error('Validation failed');
      error.type = 'validation';
      error.details = validation.error.issues;
      return next(error);
    }
    
    req.validatedData = validation.data;
    next();
  };
};

// Common validation schemas
export const paginationSchema = z.object({
  page: z.string().optional().transform(val => parseInt(val) || 1),
  limit: z.string().optional().transform(val => parseInt(val) || 10),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).optional()
});