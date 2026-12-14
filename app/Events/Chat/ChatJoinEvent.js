import { createEvent } from "../../../utils/event.js";
import * as MessageService from "../../Services/MessageService.js";

export default createEvent({
  name: "chat:join",

  /**
   * @param {{ roomId: number }} payload
   * @param {{ socket: import("socket.io").Socket, notify: Function }} context
   */
  handle: async (payload, { socket, notify }) => {
    const { roomId } = payload;
    const isAuthorized = await MessageService.canUserJoinCourse(
      socket.data.userId,
      roomId
    );

    if (!isAuthorized) {
      socket.emit("chat:error", { message: "Acesso negado ao curso." });
      return;
    }

    await socket.join(`room:${roomId}`);

    const roomSockets = await socket.in(`room:${roomId}`).fetchSockets();
    const onlineUsers = roomSockets.map((s) => s.data.userId);

    notify("chat:join", {
      roomId,
      userId: socket.data.userId,
      onlineUsers,
    });
  },
});
