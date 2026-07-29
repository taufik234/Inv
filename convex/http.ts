import { httpRouter } from "convex/server";
import { authComponent, createAuth } from "./auth";
import { invitationOG } from "./og";

const http = httpRouter();

authComponent.registerRoutes(http, createAuth, { cors: true });

// OG crawler route — serves static HTML for social previews
http.route({
  path: "/i/",
  method: "GET",
  handler: invitationOG,
});
http.route({
  path: "/i/{id}",
  method: "GET",
  handler: invitationOG,
});

export default http;
