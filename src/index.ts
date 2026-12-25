import "dotenv/config";
import { Client, GatewayIntentBits } from "discord.js";
import { closeDatabase } from "./database/connection";

const token = process.env.DISCORD_TOKEN;

if (!token) {
  console.error("DISCORD_TOKEN is missing. Copy .env.example to .env and configure it.");
  process.exitCode = 1;
} else {
  const client = new Client({
    intents: [GatewayIntentBits.Guilds],
  });

  client.once("ready", (readyClient) => {
    console.log(`BLOOD OATH MEDAL BUILDER is online as ${readyClient.user.tag}`);
  });

  client.on("error", (error) => {
    console.error("Discord client error:", error);
  });

  process.once("SIGINT", () => {
    closeDatabase();
    client.destroy();
    process.exit(0);
  });

  process.once("SIGTERM", () => {
    closeDatabase();
    client.destroy();
    process.exit(0);
  });

  void client.login(token).catch((error: unknown) => {
    console.error("Failed to log in to Discord:", error);
    process.exitCode = 1;
  });
}
