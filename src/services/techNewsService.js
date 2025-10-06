import axios from "axios";
import Parser from "rss-parser";
import { EmbedBuilder } from "discord.js";
import { GeminiService } from "./geminiService.js";

export class TechNewsService {
  constructor() {
    this.parser = new Parser();
    this.geminiService = new GeminiService();
    this.sources = [
      {
        name: "TechCrunch",
        url: "https://techcrunch.com/feed/",
        color: 0x0cbb6b,
      },
      {
        name: "Ars Technica",
        url: "https://feeds.arstechnica.com/arstechnica/technology-lab",
        color: 0xff6900,
      },
      {
        name: "The Verge",
        url: "https://www.theverge.com/rss/index.xml",
        color: 0x9d2def,
      },
      {
        name: "Hacker News",
        url: "https://hnrss.org/frontpage",
        color: 0xff6600,
      },
    ];

    this.programmingTips = [
      {
        title: "🔍 Code Review Best Practices",
        content:
          "• Tập trung vào logic hơn là style\n• Đặt câu hỏi thay vì ra lệnh\n• Giải thích 'tại sao' chứ không chỉ 'cái gì'\n• Tìm điểm tích cực để khen ngợi\n• Kiểm tra edge cases và error handling",
      },
      {
        title: "⚡ Performance Tips cho JavaScript",
        content:
          "• Sử dụng `const` và `let` thay vì `var`\n• Tránh sử dụng `for...in` cho arrays\n• Sử dụng `requestAnimationFrame` cho animations\n• Debounce các event handlers\n• Lazy load images và components",
      },
      {
        title: "🛡️ Security Checklist",
        content:
          "• Validate tất cả user inputs\n• Sử dụng HTTPS cho mọi connections\n• Hash passwords với bcrypt\n• Implement rate limiting\n• Sanitize database queries (tránh SQL injection)\n• Sử dụng CSP headers",
      },
      {
        title: "📱 Responsive Design Tips",
        content:
          "• Mobile-first approach\n• Sử dụng CSS Grid và Flexbox\n• Optimize images với srcset\n• Test trên thiết bị thật\n• Sử dụng relative units (rem, em, %)\n• Implement touch-friendly UI",
      },
      {
        title: "🗄️ Database Optimization",
        content:
          "• Tạo indexes cho các columns thường query\n• Sử dụng connection pooling\n• Implement caching strategies\n• Normalize data structure\n• Monitor slow queries\n• Regular backup và maintenance",
      },
    ];

    this.techTrends = [
      "Artificial Intelligence & Machine Learning",
      "WebAssembly (WASM)",
      "Edge Computing",
      "Serverless Architecture",
      "Blockchain & Web3",
      "Progressive Web Apps (PWA)",
      "Microservices",
      "DevOps & CI/CD",
      "Cloud Native Development",
      "Cybersecurity",
      "Internet of Things (IoT)",
      "Quantum Computing",
      "Augmented Reality (AR)",
      "5G Technology",
    ];
  }

  async fetchAndPostNews(client) {
    const channel = client.channels.cache.get(process.env.TECH_CHANNEL_ID);
    if (!channel) return;

    try {
      // Lấy tin tức từ nhiều nguồn
      const articles = await this.fetchFromMultipleSources();

      // Lấy chỉ 3 bài viết mới nhất để post
      const latestArticles = articles.slice(0, 3);

      for (const article of latestArticles) {
        // Enhance description using Gemini AI if available
        if (this.geminiService.isAvailable()) {
          article.description = await this.geminiService.enhanceNewsDescription(
            article.title,
            article.description
          );
        }

        const embed = this.createNewsEmbed(article);
        await channel.send({ embeds: [embed] });

        // Delay để tránh rate limiting
        await this.delay(2000);
      }
    } catch (error) {
      console.error("❌ Lỗi fetch tin tức:", error);
    }
  }

  async fetchFromMultipleSources() {
    const allArticles = [];

    for (const source of this.sources) {
      try {
        const feed = await this.parser.parseURL(source.url);

        const articles = feed.items.slice(0, 3).map((item) => ({
          title: item.title,
          url: item.link,
          description: this.cleanDescription(
            item.contentSnippet || item.content
          ),
          publishedDate: item.pubDate || item.isoDate,
          source: source.name,
        }));

        allArticles.push(...articles);
      } catch (error) {
        console.error(`❌ Lỗi fetch từ ${source.name}:`, error.message);
      }
    }

    return allArticles;
  }

  createNewsEmbed(article) {
    const source = this.sources.find((s) => s.name === article.source);
    const color = source ? source.color : 0x00ae86;

    const embed = new EmbedBuilder()
      .setTitle(
        article.title.length > 256
          ? article.title.substring(0, 253) + "..."
          : article.title
      )
      .setURL(article.url)
      .setColor(color)
      .setFooter({
        text: `${article.source} • ${new Date(
          article.published_date
        ).toLocaleDateString("vi-VN")}`,
      })
      .setTimestamp();

    if (article.description) {
      const description =
        article.description.length > 4096
          ? article.description.substring(0, 4093) + "..."
          : article.description;
      embed.setDescription(description);
    }

    return embed;
  }

  async sendDailyTip(client) {
    const channel = client.channels.cache.get(process.env.TECH_CHANNEL_ID);
    if (!channel) return;

    try {
      let tip;

      // Generate new tip using Gemini AI
      if (this.geminiService.isAvailable()) {
        const topics = [
          "javascript",
          "python",
          "react",
          "nodejs",
          "database",
          "git",
          "clean code",
        ];
        const randomTopic = topics[Math.floor(Math.random() * topics.length)];

        tip = await this.geminiService.generateTechTip(randomTopic);
      } else {
        // Fallback to hardcoded tips
        tip =
          this.programmingTips[
            Math.floor(Math.random() * this.programmingTips.length)
          ];
      }

      const embed = new EmbedBuilder()
        .setTitle("💡 Tip Lập Trình Hàng Ngày")
        .setDescription(`${tip.title}\n\n${tip.content}`)
        .setColor(0xffd700)
        .addFields({
          name: "🏷️ Thông tin",
          value: `**Ngôn ngữ:** ${tip.language || "General"}\n**Độ khó:** ${
            tip.difficulty || "General"
          }`,
          inline: true,
        })
        .setFooter({ text: "TechUp Bot • Mỗi ngày một tip mới!" })
        .setTimestamp();

      await channel.send({ embeds: [embed] });
    } catch (error) {
      console.error("❌ Lỗi gửi daily tip:", error);
    }
  }

  async getTechTrends() {
    try {
      let trends;

      if (this.geminiService.isAvailable()) {
        // Get recent articles from RSS feeds for trend analysis
        const recentArticles = await this.fetchFromMultipleSources();

        if (recentArticles.length > 0) {
          // Use Gemini AI to analyze trends from recent news
          trends = await this.geminiService.analyzeTechTrends(recentArticles);

          // Format for display
          trends = trends.map(
            (trend, index) =>
              `${index + 1}. **${trend.name}** (${
                trend.popularity_score
              }/100)\n   📁 ${trend.category} - ${trend.description}`
          );
        } else {
          // Fallback to hardcoded trends
          trends = this.techTrends
            .sort(() => 0.5 - Math.random())
            .slice(0, 5)
            .map((trend, index) => `${index + 1}. ${trend}`);
        }
      } else {
        // Fallback to hardcoded trends
        trends = this.techTrends
          .sort(() => 0.5 - Math.random())
          .slice(0, 5)
          .map((trend, index) => `${index + 1}. ${trend}`);
      }

      return trends;
    } catch (error) {
      console.error("❌ Lỗi lấy tech trends:", error);
      return [
        "1. AI & Machine Learning",
        "2. Cloud Computing",
        "3. Blockchain",
      ];
    }
  }

  async searchTechNews(query, limit = 5) {
    try {
      // Search online directly
      return await this.searchOnlineTechNews(query, limit);
    } catch (error) {
      console.error("❌ Lỗi search tech news:", error);
      return [];
    }
  }

  async searchOnlineTechNews(query, limit = 5) {
    try {
      // Search multiple sources for the query
      const results = [];

      for (const source of this.sources.slice(0, 2)) {
        // Limit to 2 sources to avoid rate limiting
        try {
          const feed = await this.parser.parseURL(source.url);
          const matchingArticles = feed.items
            .filter(
              (item) =>
                item.title.toLowerCase().includes(query.toLowerCase()) ||
                (item.contentSnippet &&
                  item.contentSnippet
                    .toLowerCase()
                    .includes(query.toLowerCase()))
            )
            .slice(0, Math.ceil(limit / 2))
            .map((item) => ({
              title: item.title,
              url: item.link,
              description: this.cleanDescription(
                item.contentSnippet || item.content
              ),
              published_date: item.pubDate || item.isoDate,
              source: source.name,
            }));

          results.push(...matchingArticles);
        } catch (error) {
          console.error(`❌ Lỗi search từ ${source.name}:`, error.message);
        }
      }

      return results.slice(0, limit);
    } catch (error) {
      console.error("❌ Lỗi search online:", error);
      return [];
    }
  }

  cleanDescription(text) {
    if (!text) return "";

    // Remove HTML tags
    let cleaned = text.replace(/<[^>]*>/g, "");

    // Remove extra whitespace
    cleaned = cleaned.replace(/\s+/g, " ").trim();

    // Limit length
    if (cleaned.length > 500) {
      cleaned = cleaned.substring(0, 497) + "...";
    }

    return cleaned;
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
