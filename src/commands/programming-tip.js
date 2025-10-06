import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("programming-tip")
    .setDescription("Nhận tips lập trình hữu ích")
    .addStringOption((option) =>
      option
        .setName("language")
        .setDescription("Chọn ngôn ngữ lập trình")
        .setRequired(false)
        .addChoices(
          { name: "JavaScript", value: "JavaScript" },
          { name: "Python", value: "Python" },
          { name: "Java", value: "Java" },
          { name: "C#", value: "C#" },
          { name: "Go", value: "Go" },
          { name: "Rust", value: "Rust" },
          { name: "PHP", value: "PHP" },
          { name: "Git", value: "Git" },
          { name: "General", value: "General" }
        )
    ),

  async execute(interaction) {
    await interaction.deferReply();

    try {
      const techNewsService = interaction.client.techNewsService;
      const language = interaction.options.getString("language");

      let tip;

      // Try to generate tip using Gemini AI
      if (techNewsService && techNewsService.geminiService.isAvailable()) {
        try {
          tip = await techNewsService.geminiService.generateTechTip(
            language || "general"
          );
        } catch (geminiError) {
          console.log("❌ Lỗi Gemini AI, sử dụng fallback tips");
        }
      }

      // Fallback to hardcoded tips
      if (!tip) {
        const fallbackTips = [
          {
            title: "🚀 Optimize Your Code",
            content:
              "Luôn đo lường performance trước khi optimize. Premature optimization is the root of all evil!",
            language: "General",
            difficulty: "Intermediate",
          },
          {
            title: "📝 Clean Code",
            content:
              "Code được viết nhiều hơn được đọc. Hãy viết code sao cho người khác (và chính bạn sau 6 tháng) có thể hiểu được.",
            language: "General",
            difficulty: "Beginner",
          },
          {
            title: "🔍 Debug Effectively",
            content:
              "Sử dụng debugger thay vì console.log/print. Học cách đọc stack trace và error messages.",
            language: "General",
            difficulty: "Beginner",
          },
          {
            title: "🛡️ Security First",
            content:
              "Luôn validate input từ user. Không bao giờ tin tưởng data từ client-side. Sử dụng HTTPS và hash passwords.",
            language: "Security",
            difficulty: "Intermediate",
          },
          {
            title: "🗂️ Git Best Practices",
            content:
              "Commit thường xuyên với messages có ý nghĩa. Sử dụng branch cho feature mới. Pull request để review code.",
            language: "Git",
            difficulty: "Beginner",
          },
        ];

        // Filter by language if specified
        let filteredTips = fallbackTips;
        if (language && language !== "General") {
          filteredTips = fallbackTips.filter(
            (t) =>
              t.language.toLowerCase() === language.toLowerCase() ||
              t.language === "General"
          );
        }

        tip = filteredTips[Math.floor(Math.random() * filteredTips.length)];
      }

      const embed = new EmbedBuilder()
        .setTitle("💡 Programming Tip")
        .addFields(
          {
            name: tip.title,
            value: tip.content,
            inline: false,
          },
          {
            name: "🏷️ Thông tin",
            value: `**Ngôn ngữ:** ${tip.language || "General"}\n**Độ khó:** ${
              tip.difficulty || "General"
            }`,
            inline: true,
          }
        )
        .setColor(0x00d4ff)
        .setFooter({ text: "TechUp Bot • Học mỗi ngày một chút!" })
        .setTimestamp();

      // Add tags if available
      if (tip.tags) {
        embed.addFields({
          name: "🏷️ Tags",
          value: tip.tags
            .split(",")
            .map((tag) => `\`${tag.trim()}\``)
            .join(" "),
          inline: true,
        });
      }

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error("❌ Lỗi trong programming-tip command:", error);
      await interaction.editReply({
        content:
          "❌ Có lỗi xảy ra khi lấy programming tip. Vui lòng thử lại sau!",
      });
    }
  },
};
