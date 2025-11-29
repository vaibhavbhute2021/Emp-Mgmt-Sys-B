export const send = (res, code, ok, message, data = null) =>
  res.status(code).json({ status: ok, message, data });

export const sendSuccess = (res, message = 'OK', data = null, code = 200) =>
  send(res, code, true, message, data);

export const sendError = (res, message = 'Bad Request', data = null, code = 400) =>
  send(res, code, false, message, data);

export const sendServerError = (res, error, message = 'Internal Server Error') => {
  console.error(error);
  return res.status(500).json({
    status: false,
    message,
    data: null,
    error: error?.message ?? 'Unknown Error',
  });
};