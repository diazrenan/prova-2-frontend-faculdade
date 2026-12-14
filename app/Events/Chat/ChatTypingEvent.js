import { createEvent } from "../../../utils/event.js";

export default createEvent({
  name: "chat:typing",

  /**
   * @param {{ roomId: number }} payload
   * @param {{ socket: import("socket.io").Socket, notify: Function }} context
   */
  handle: async (payload, { socket, notify }) => {
    const { roomId } = payload;

    notify("chat:typing", {
      roomId,
      userId: socket.data.userId,
    });
  },
});
