export function ok(res, data, meta = undefined, status = 200) {
  const payload = { success: true, data };
  if (meta !== undefined) {
    payload.meta = meta;
  }
  return res.status(status).json(payload);
}

export function created(res, data, meta = undefined) {
  return ok(res, data, meta, 201);
}

export function fail(res, code, message, status = 400, details = undefined) {
  const error = { code, message };
  if (details !== undefined) {
    error.details = details;
  }
  return res.status(status).json({ success: false, error });
}
