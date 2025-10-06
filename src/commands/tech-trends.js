import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("tech-trends")
    .setDescription("Xem các xu hướng công nghệ đang hot"),

  async execute(interaction) {
    await interaction.deferReply();

    try {
      const techNewsService = interaction.client.techNewsService;
      const trends = await techNewsService.getTechTrends();

      const embed = new EmbedBuilder()
        .setTitle("📈 Xu Hướng Công Nghệ Đang Hot")
        .setDescription(
          "Những công nghệ đang được quan tâm nhiều nhất hiện tại:"
        )
        .addFields(
          {
            name: "🔥 Top Trends",
            value: trends.join("\n"),
            inline: false,
          },
          {
            name: "💡 Lời khuyên",
            value:
              "Hãy tìm hiểu sâu hơn về những công nghệ này để nâng cao kỹ năng của bạn!",
            inline: false,
          }
        )
        .setColor(0xff6b35)
        .setFooter({ text: "TechUp Bot • Cập nhật xu hướng công nghệ" })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error("❌ Lỗi trong tech-trends command:", error);
      await interaction.editReply({
        content:
          "❌ Có lỗi xảy ra khi lấy xu hướng công nghệ. Vui lòng thử lại sau!",
      });
    }
  },
};
