module.exports = {
  ROLES: { USER: "user", ADMIN: "admin" },

  TASK_STATUS: { TODO: "todo", IN_PROGRESS: "in_progress", DONE: "done" },

  TASK_PRIORITY: { LOW: "low", MEDIUM: "medium", HIGH: "high" },

  PAGINATION: { DEFAULT_PAGE: 1, DEFAULT_LIMIT: 10, MAX_LIMIT: 50 },

  TOKEN_TYPES: { ACCESS: "access", REFRESH: "refresh" },

  HTTP: {
    OK: 200, CREATED: 201,
    BAD_REQUEST: 400, UNAUTHORIZED: 401,
    FORBIDDEN: 403, NOT_FOUND: 404,
    CONFLICT: 409, UNPROCESSABLE: 422,
    SERVER_ERROR: 500,
  },
};