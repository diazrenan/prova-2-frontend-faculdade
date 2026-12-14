import { createJob } from "../../utils/job.js";
import * as ElasticService from "../Services/ElasticService.js";

export default createJob({
  name: "sync-elastic",

  /**
   * @param {{ action: "index" | "delete", userId: number }} payload
   */
  handle: async (payload) => {
    const { action, userId } = payload;

    const isIndex = action === "index";
    if (isIndex) {
      await ElasticService.indexUser(userId);
      return;
    }

    await ElasticService.deleteUser(userId);
  },
});
