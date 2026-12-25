import {
  AutocompleteInteraction, ChatInputCommandInteraction, EmbedBuilder,
  SlashCommandBuilder, SlashCommandStringOption,
} from "discord.js";
import { getMedal, Medal, searchMedals, sharedTags } from "../data/medals";

const medalOption = (name: string, description: string) => (option: SlashCommandStringOption) =>
  option.setName(name).setDescription(description).setRequired(true).setAutocomplete(true);

export const commands = [
  new SlashCommandBuilder().setName("medal").setDescription("معلومات ميدالية | Medal info")
    .addStringOption(medalOption("name", "Medal")),
  new SlashCommandBuilder().setName("set").setDescription("تحليل طقم | Analyze a 3 medal set")
    .addStringOption(medalOption("first", "Medal 1"))
    .addStringOption(medalOption("second", "Medal 2"))
    .addStringOption(medalOption("third", "Medal 3")),
].map((command) => command.toJSON());

const title = (m: Medal) => (m.nameAr ? `${m.nameEn} | ${m.nameAr}` : m.nameEn).slice(0, 256);
const lines = (items: string[]) => (items.join("\n") || "—").slice(0, 1024);

export async function autocomplete(interaction: AutocompleteInteraction): Promise<void> {
  const results = searchMedals(interaction.options.getFocused());
  await interaction.respond(results.map((m) => ({ name: title(m).slice(0, 100), value: m.id.slice(0, 100) })));
}

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const names = interaction.commandName === "set" ? ["first", "second", "third"] : ["name"];
  const medals = names.map((n) => getMedal(interaction.options.getString(n, true)));
  if (!medals.every((m): m is Medal => m !== undefined)) {
    await interaction.reply({ content: "اختر الميدالية من القائمة | Pick from the list", ephemeral: true });
    return;
  }
  const embed = new EmbedBuilder();
  if (interaction.commandName === "medal") {
    const [m] = medals;
    embed.setTitle(title(m)).addFields(
      { name: "Unique traits", value: lines(m.uniqueTraits) },
      { name: "Extra traits", value: lines(m.extraTraits) },
      { name: "Tags", value: lines(m.tags) },
    );
    if (m.imageUrl?.startsWith("https://")) embed.setThumbnail(m.imageUrl);
  } else {
    embed.setTitle("طقم الميداليات | Medal set").addFields(
      { name: "Medals", value: lines(medals.map(title)) },
      { name: "Shared tags", value: lines(sharedTags(medals).map(([tag, n]) => `${tag} ×${n}`)) },
    );
  }
  await interaction.reply({ embeds: [embed] });
}
