import { HttpError } from './errorMiddleware.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VALID_PRIORITIES = ['Low', 'Medium', 'High'];
const VALID_STATUSES = ['Pending', 'In Progress', 'Completed'];
const VALID_SORT_BY = ['due_date', 'created_at'];
const VALID_SORT_ORDER = ['asc', 'desc'];

function sanitizeText(value) {
  if (typeof value !== 'string') return '';
  // Strip null bytes and ASCII control chars except newlines/tabs
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

function parseOptionalDueDate(rawValue) {
  if (rawValue === undefined || rawValue === null || rawValue === '') {
    return null;
  }
  if (typeof rawValue !== 'string') {
    throw new HttpError(400, 'due_date must be an ISO date string or null.', 'VALIDATION_ERROR');
  }
  const trimmed = rawValue.trim();
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    throw new HttpError(400, 'due_date is not a valid date.', 'VALIDATION_ERROR');
  }
  return parsed.toISOString();
}

export function validateTaskId(req, res, next) {
  const { id } = req.params;
  if (!id || !UUID_REGEX.test(id)) {
    return next(new HttpError(400, 'Invalid task ID format. Expected a valid UUID.', 'INVALID_ID'));
  }
  return next();
}

export function validateCreateTask(req, res, next) {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new HttpError(400, 'Request body must be a JSON object.', 'VALIDATION_ERROR');
    }

    const title = sanitizeText(body.title);
    if (!title) {
      throw new HttpError(400, 'Task title is required.', 'VALIDATION_ERROR');
    }
    if (title.length > 255) {
      throw new HttpError(400, 'Task title cannot exceed 255 characters.', 'VALIDATION_ERROR');
    }

    const description = body.description === undefined || body.description === null
      ? ''
      : sanitizeText(String(body.description));
    if (description.length > 5000) {
      throw new HttpError(400, 'Description cannot exceed 5000 characters.', 'VALIDATION_ERROR');
    }

    const rawCategory = body.category === undefined || body.category === null
      ? 'General'
      : sanitizeText(String(body.category));
    const category = rawCategory || 'General';
    if (category.length > 100) {
      throw new HttpError(400, 'Category cannot exceed 100 characters.', 'VALIDATION_ERROR');
    }

    const priority = body.priority === undefined || body.priority === null || body.priority === ''
      ? 'Medium'
      : String(body.priority).trim();
    if (!VALID_PRIORITIES.includes(priority)) {
      throw new HttpError(
        400,
        `Priority must be one of: ${VALID_PRIORITIES.join(', ')}.`,
        'VALIDATION_ERROR'
      );
    }

    const status = body.status === undefined || body.status === null || body.status === ''
      ? 'Pending'
      : String(body.status).trim();
    if (!VALID_STATUSES.includes(status)) {
      throw new HttpError(
        400,
        `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
        'VALIDATION_ERROR'
      );
    }

    const due_date = parseOptionalDueDate(body.due_date);

    req.validatedBody = {
      title,
      description,
      category,
      priority,
      status,
      due_date,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

export function validateUpdateTask(req, res, next) {
  return validateCreateTask(req, res, next);
}

export function validateStatusUpdate(req, res, next) {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new HttpError(400, 'Request body must be a JSON object.', 'VALIDATION_ERROR');
    }

    const status = typeof body.status === 'string' ? body.status.trim() : '';
    if (!VALID_STATUSES.includes(status)) {
      throw new HttpError(
        400,
        `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
        'VALIDATION_ERROR'
      );
    }

    req.validatedBody = { status };
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validateTaskQuery(req, res, next) {
  try {
    const { search, category, priority, status, sortBy, sortOrder } = req.query;
    const validated = {};

    if (typeof search === 'string' && search.trim()) {
      validated.search = sanitizeText(search).slice(0, 200);
    }

    if (typeof category === 'string' && category.trim() && category.trim() !== 'All') {
      validated.category = sanitizeText(category).slice(0, 100);
    }

    if (typeof priority === 'string' && priority.trim() && priority.trim() !== 'All') {
      const normalized = priority.trim();
      if (!VALID_PRIORITIES.includes(normalized)) {
        throw new HttpError(400, 'Invalid priority filter value.', 'VALIDATION_ERROR');
      }
      validated.priority = normalized;
    }

    if (typeof status === 'string' && status.trim() && status.trim() !== 'All') {
      const normalized = status.trim();
      if (!VALID_STATUSES.includes(normalized)) {
        throw new HttpError(400, 'Invalid status filter value.', 'VALIDATION_ERROR');
      }
      validated.status = normalized;
    }

    if (typeof sortBy === 'string' && sortBy.trim()) {
      const normalized = sortBy.trim();
      if (!VALID_SORT_BY.includes(normalized)) {
        throw new HttpError(400, 'sortBy must be due_date or created_at.', 'VALIDATION_ERROR');
      }
      validated.sortBy = normalized;
    } else {
      validated.sortBy = 'created_at';
    }

    if (typeof sortOrder === 'string' && sortOrder.trim()) {
      const normalized = sortOrder.trim().toLowerCase();
      if (!VALID_SORT_ORDER.includes(normalized)) {
        throw new HttpError(400, 'sortOrder must be asc or desc.', 'VALIDATION_ERROR');
      }
      validated.sortOrder = normalized;
    } else {
      validated.sortOrder = 'desc';
    }

    req.validatedQuery = validated;
    return next();
  } catch (error) {
    return next(error);
  }
}
