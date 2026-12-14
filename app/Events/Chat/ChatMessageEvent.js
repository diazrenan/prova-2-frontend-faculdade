import { createEvent } from "../../../utils/event.js";
import * as QueueService from "../../Services/QueueService.js";

export default createEvent({
  name: "chat:message",

  /**
   * @param {{ roomId: number, text: string }} payload
   * @param {{ socket: import("socket.io").Socket, notify: Function }} context
   */
  handle: async (payload, { socket, notify }) => {
    const { roomId, text } = payload;

    const isInRoom = socket.rooms.has(`room:${roomId}`);
    const hasText = typeof text === "string" && text.trim().length > 0;

    if (!isInRoom) {
      socket.emit("chat:error", { message: "Você não está nesta sala." });
      return;
    }

    if (!hasText) {
      socket.emit("chat:error", { message: "Mensagem não pode ser vazia." });
      return;
    }

    notify("chat:message", {
      roomId,
      userId: socket.data.userId,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    });

    await QueueService.publishToQueue("save-message", {
      courseId: roomId,
      userId: socket.data.userId,
      text: text.trim(),
    });
  },
});
