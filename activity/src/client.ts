import { DiscordSDK } from "@discord/embedded-app-sdk";

const clientId = document.currentScript?.getAttribute("data-client-id");

// frame_id is only present when the page is opened inside Discord.
if (clientId && new URLSearchParams(location.search).has("frame_id")) {
  new DiscordSDK(clientId).ready().catch((error) => console.error("Discord SDK failed:", error));
}
