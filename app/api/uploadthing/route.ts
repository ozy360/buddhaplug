import { createRouteHandler } from "uploadthing/next";
import { uploadRouter } from "./core";

// Uses UPLOADTHING_TOKEN from the environment.
export const { GET, POST } = createRouteHandler({ router: uploadRouter });
