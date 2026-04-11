/**
 * Standardized API response helpers matching PRD response schema:
 * { success, data, message, meta }
 */

const success = (res, { data = null, message = 'Success', meta = null, statusCode = 200 } = {}) => {
  const response = { success: true, data, message };
  if (meta) response.meta = meta;
  return res.status(statusCode).json(response);
};

const created = (res, { data = null, message = 'Created successfully' } = {}) => {
  return res.status(201).json({ success: true, data, message });
};

const error = (res, { statusCode = 500, code = 'SERVER_ERROR', message = 'Internal Server Error', fields = null } = {}) => {
  const response = {
    success: false,
    error: { code, message },
  };
  if (fields) response.error.fields = fields;
  return res.status(statusCode).json(response);
};

const paginated = (res, { data, page, limit, total, message = 'Success' }) => {
  return res.status(200).json({
    success: true,
    data,
    message,
    meta: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

module.exports = { success, created, error, paginated };
