const sendSuccess = (res, data = null, message = "Success", status = 200) =>
  res.status(status).json({ success: true, message, data });

const sendError = (res, message = "An error occurred", status = 500, errors = null) =>
  res.status(status).json({ success: false, message, ...(errors && { errors }) });

const sendPaginated = (res, data, pagination, message = "Success") =>
  res.status(200).json({ success: true, message, data, pagination });

module.exports = { sendSuccess, sendError, sendPaginated };