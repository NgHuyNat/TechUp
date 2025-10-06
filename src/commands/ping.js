import { SlashCommandBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Kiểm tra độ trễ của bot"),

  async execute(interaction) {
    const startTime = Date.now();

    await interaction.reply({
      content: "🏓 Pinging...",
    });

    const endTime = Date.now();
    const roundtripLatency = endTime - startTime;
    const wsLatency = interaction.client.ws.ping;

    await interaction.editReply({
      content: `🏓 Pong!\n📶 Độ trễ: ${roundtripLatency}ms\n💓 WebSocket: ${wsLatency}ms`,
    });
  },
};
