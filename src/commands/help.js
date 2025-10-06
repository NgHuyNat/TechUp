import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Xem danh sách các lệnh và hướng dẫn sử dụng"),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle("🤖 TechUp Bot - Hướng Dẫn Sử Dụng")
      .setDescription(
        "Bot chuyên cập nhật tin tức và kiến thức công nghệ cho lập trình viên"
      )
      .addFields(
        {
          name: "📰 Lệnh Tin Tức",
          value:
            "`/tech-news` - Lấy tin tức công nghệ mới nhất\n`/tech-news search:<từ khóa>` - Tìm kiếm tin tức\n`/tech-trends` - Xem xu hướng công nghệ hot",
          inline: false,
        },
        {
          name: "💡 Lệnh Học Tập",
          value:
            "`/programming-tip` - Nhận tips lập trình ngẫu nhiên\n`/programming-tip language:<ngôn ngữ>` - Tips theo ngôn ngữ\n`/preferences` - Thiết lập sở thích cá nhân",
          inline: false,
        },
        {
          name: "⚙️ Lệnh Khác",
          value:
            "`/ping` - Kiểm tra độ trễ bot\n`/help` - Hiển thị hướng dẫn này",
          inline: false,
        },
        {
          name: "🤖 Tính Năng Tự Động",
          value:
            "• Cập nhật tin tức tự động mỗi giờ\n• Gửi tip lập trình hàng ngày lúc 9:00 AM\n• Thông báo về công nghệ mới trending",
          inline: false,
        },
        {
          name: "📚 Nguồn Tin Tức",
          value: "TechCrunch, Ars Technica, The Verge, Hacker News",
          inline: true,
        },
        {
          name: "🔧 Hỗ Trợ",
          value: "Gặp lỗi? Liên hệ admin server hoặc tạo issue trên GitHub",
          inline: true,
        }
      )
      .setColor(0x00d4ff)
      .setFooter({ text: "TechUp Bot v1.0.0 • Phát triển bởi [Your Name]" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
