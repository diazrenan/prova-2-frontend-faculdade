import { createJob } from "../../utils/job.js";
import * as MessageService from "../Services/MessageService.js";

export default createJob({
  name: "save-message",

  /**
   * @param {{ courseId: number, userId: number, text: string }} payload
   */
  handle: async (payload) => {
    await MessageService.create(payload);
  },
});
