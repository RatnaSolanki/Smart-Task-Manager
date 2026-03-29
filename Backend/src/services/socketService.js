const logger = require("../utils/logger");

let io;

const init = (server) => {
  const { Server } = require("socket.io");
  io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL, credentials: true },
  });

  io.on("connection", (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on("join_room", (userId) => socket.join(userId));

    socket.on("disconnect", () =>
      logger.info(`Socket disconnected: ${socket.id}`)
    );
  });

  return io;
};

const emitToUser = (userId, event, data) => {
  if (io) io.to(userId.toString()).emit(event, data);
};

const emitTaskUpdate = (userId, task) =>
  emitToUser(userId, "task:update", task);

module.exports = { init, emitToUser, emitTaskUpdate };