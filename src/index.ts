import "dotenv/config";
import { Client, GatewayIntentBits } from "discord.js";
import { closeDatabase } from "./database/connection";
import { autocomplete, commands, execute } from "./commands";
import { startSync } from "./data/sync";

const token = process.env.DISCORD_TOKEN;

if (!token) {
  console.error("DISCORD_TOKEN is missing. Copy .env.example to .env and configure it.");
  process.exitCode = 1;
} else {
  const client = new Client({
    intents: [GatewayIntentBits.Guilds],
  });

  client.once("ready", async (readyClient) => {
    console.log(`BLOOD OATH MEDAL BUILDER is online as ${readyClient.user.tag}`);
    startSync(process.env.DATA_URL, Number(process.env.SYNC_HOURS));
    try {
      await readyClient.application.commands.set(commands);
    } catch (error) {
      console.error("Failed to register commands:", error);
    }
  });

  client.on("interactionCreate", async (interaction) => {
    try {
      if (interaction.isAutocomplete()) await autocomplete(interaction);
      else if (interaction.isChatInputCommand()) await execute(interaction);
    } catch (error) {
      console.error("Interaction failed:", error);
    }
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
