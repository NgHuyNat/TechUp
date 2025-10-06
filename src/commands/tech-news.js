import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("tech-news")
    .setDescription("Lấy tin tức công nghệ mới nhất")
    .addStringOption((option) =>
      option
        .setName("search")
        .setDescription("Tìm kiếm tin tức về chủ đề cụ thể")
        .setRequired(false)
    )
    .addIntegerOption((option) =>
      option
        .setName("limit")
        .setDescription("Số lượng tin tức (tối đa 10)")
        .setRequired(false)
        .setMinValue(1)
        .setMaxValue(10)
    ),

  async execute(interaction) {
    try {
      console.log(`🔍 ${interaction.user.tag} đang sử dụng lệnh /tech-news`);

      // Defer reply to avoid timeout
      await interaction.deferReply();

      const techNewsService = interaction.client.techNewsService;
      if (!techNewsService) {
        console.error("❌ TechNewsService không khả dụng");
        return await interaction.editReply({
          content: "❌ Service không khả dụng. Vui lòng thử lại sau!",
        });
      }

      console.log("✅ TechNewsService OK, đang lấy tin tức...");

      const searchQuery = interaction.options.getString("search");
      const limit = interaction.options.getInteger("limit") || 5;

      let articles;

      try {
        console.log("📡 Đang lấy tin tức mới nhất từ RSS feeds...");

        if (searchQuery) {
          // Search online first, then filter
          articles = await techNewsService.searchOnlineTechNews(
            searchQuery,
            limit
          );

          if (articles.length === 0) {
            return await interaction.editReply({
              content: `❌ Không tìm thấy tin tức nào về "${searchQuery}". Thử lại với từ khóa khác!`,
            });
          }
        } else {
          // Fetch fresh articles from RSS feeds
          articles = await techNewsService.fetchFromMultipleSources();
          articles = articles.slice(0, limit); // Limit results

          if (articles.length === 0) {
            return await interaction.editReply({
              content:
                "❌ Không thể tải tin tức từ các nguồn RSS lúc này. Vui lòng thử lại sau vài phút!",
            });
          }
        }

        console.log(`✅ Đã lấy ${articles.length} bài viết từ RSS feeds`);
      } catch (fetchError) {
        console.error("❌ Lỗi fetch RSS feeds:", fetchError);
        return await interaction.editReply({
          content:
            "❌ Lỗi kết nối đến các nguồn tin tức. Vui lòng thử lại sau!",
        });
      }

      const embeds = [];

      // Create header embed
      const headerEmbed = new EmbedBuilder()
        .setTitle(
          searchQuery
            ? `🔍 Kết quả tìm kiếm: "${searchQuery}"`
            : "📰 Tin Tức Công Nghệ Mới Nhất"
        )
        .setDescription(`Tìm thấy ${articles.length} bài viết`)
        .setColor(0x00d4ff)
        .setTimestamp();

      embeds.push(headerEmbed);

      // Create embeds for articles (max 4 more embeds due to Discord limit)
      const maxArticles = Math.min(articles.length, 4);
      for (let i = 0; i < maxArticles; i++) {
        const article = articles[i];
        const embed = techNewsService.createNewsEmbed(article);
        embeds.push(embed);
      }

      await interaction.editReply({
        content: null, // Clear loading message
        embeds,
      });

      // If there are more articles, send them in a follow-up message
      if (articles.length > 4) {
        const remainingEmbeds = [];
        for (let i = 4; i < Math.min(articles.length, 8); i++) {
          const article = articles[i];
          const embed = techNewsService.createNewsEmbed(article);
          remainingEmbeds.push(embed);
        }

        if (remainingEmbeds.length > 0) {
          await interaction.followUp({
            embeds: remainingEmbeds,
          });
        }
      }
    } catch (error) {
      console.error("❌ Lỗi trong tech-news command:", error);

      // Try to respond with error (interaction is deferred)
      try {
        await interaction.editReply({
          content: "❌ Có lỗi xảy ra khi lấy tin tức. Vui lòng thử lại sau!",
        });
      } catch (replyError) {
        console.error("❌ Không thể gửi error message:", replyError);
      }
    }
  },
};
