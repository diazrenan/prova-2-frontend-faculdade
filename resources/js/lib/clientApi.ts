import axios from "axios";

const clientApi = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

export { clientApi };
