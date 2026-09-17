import worker from "./worker.js";

const GLOBE_DIRECTORY_PATH = "/opendesign-landing/anthropic-globe";

export default {
  async fetch(request, environment, context) {
    const url = new URL(request.url);

    if (url.pathname === GLOBE_DIRECTORY_PATH) {
      url.pathname = `${GLOBE_DIRECTORY_PATH}/`;
      return environment.ASSETS.fetch(new Request(url, request));
    }

    return worker.fetch(request, environment, context);
  },
};
