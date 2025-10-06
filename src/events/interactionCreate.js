import { Events } from "discord.js";

export default {
  name: Events.InteractionCreate,
  async execute(interaction) {
    if (!interaction.isChatInputCommand()) return;

    const command = interaction.client.commands?.get(interaction.commandName);

    if (!command) {
      console.error(`❌ Không tìm thấy lệnh ${interaction.commandName}`);
      return;
    }

    try {
      await command.execute(interaction);
      console.log(
        `✅ ${interaction.user.tag} đã sử dụng lệnh /${interaction.commandName}`
      );
    } catch (error) {
      console.error(
        `❌ Lỗi khi thực thi lệnh ${interaction.commandName}:`,
        error
      );

      // Only try to respond if the interaction hasn't been handled
      try {
        const errorMessage = "❌ Có lỗi xảy ra khi thực thi lệnh này!";

        if (interaction.deferred) {
          // If deferred, use editReply
          await interaction.editReply({
            content: errorMessage,
          });
        } else if (!interaction.replied) {
          // If not replied yet, use reply
          await interaction.reply({
            content: errorMessage,
            flags: 64, // Ephemeral flag
          });
        }
        // If already replied, don't do anything to avoid further errors
      } catch (followUpError) {
        console.error(`❌ Không thể gửi error message:`, followUpError);
      }
    }
  },
};
