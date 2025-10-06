import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("preferences")
    .setDescription("Xem các chủ đề công nghệ có sẵn và lời khuyên")
    .addStringOption((option) =>
      option
        .setName("category")
        .setDescription("Xem thông tin về danh mục cụ thể")
        .setRequired(false)
        .addChoices(
          { name: "Programming Languages", value: "languages" },
          { name: "Web Development", value: "web" },
          { name: "Mobile Development", value: "mobile" },
          { name: "AI & Machine Learning", value: "ai" },
          { name: "DevOps & Cloud", value: "devops" },
          { name: "Cybersecurity", value: "security" }
        )
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    try {
      const category = interaction.options.getString("category");

      if (!category) {
        await this.showAllCategories(interaction);
      } else {
        await this.showCategoryDetails(interaction, category);
      }
    } catch (error) {
      console.error("❌ Lỗi trong preferences command:", error);
      await interaction.editReply({
        content: "❌ Có lỗi xảy ra. Vui lòng thử lại sau!",
      });
    }
  },

  async showAllCategories(interaction) {
    const embed = new EmbedBuilder()
      .setTitle("📚 Danh Mục Công Nghệ")
      .setDescription("Chọn một danh mục để xem thông tin chi tiết:")
      .addFields(
        {
          name: "💻 Programming Languages",
          value: "JavaScript, Python, Java, C#, Go, Rust, PHP, TypeScript",
          inline: false,
        },
        {
          name: "🌐 Web Development",
          value: "React, Vue, Angular, Node.js, Frontend, Backend, FullStack",
          inline: false,
        },
        {
          name: "📱 Mobile Development",
          value: "React Native, Flutter, iOS, Android, Xamarin",
          inline: false,
        },
        {
          name: "🤖 AI & Machine Learning",
          value: "TensorFlow, PyTorch, NLP, Computer Vision, Data Science",
          inline: false,
        },
        {
          name: "☁️ DevOps & Cloud",
          value: "AWS, Azure, Docker, Kubernetes, CI/CD, Infrastructure",
          inline: false,
        },
        {
          name: "🔒 Cybersecurity",
          value: "Penetration Testing, Encryption, Network Security, OWASP",
          inline: false,
        }
      )
      .setColor(0x00d4ff)
      .setFooter({
        text: "Sử dụng /preferences category:tên_danh_mục để xem chi tiết",
      });

    await interaction.editReply({ embeds: [embed] });
  },

  async showCategoryDetails(interaction, category) {
    const categories = {
      languages: {
        title: "💻 Programming Languages",
        description: "Các ngôn ngữ lập trình phổ biến và xu hướng hiện tại:",
        fields: [
          {
            name: "� Hot Languages 2024",
            value:
              "• **JavaScript** - Vẫn là vua của web\n• **Python** - AI/ML và data science\n• **TypeScript** - JavaScript với type safety\n• **Rust** - Performance và memory safety\n• **Go** - Microservices và cloud native",
          },
          {
            name: "� Lời khuyên",
            value:
              "Bắt đầu với JavaScript hoặc Python nếu bạn mới học lập trình!",
          },
        ],
        color: 0xff6b35,
      },
      web: {
        title: "🌐 Web Development",
        description: "Công nghệ phát triển web frontend và backend:",
        fields: [
          {
            name: "⚛️ Frontend Frameworks",
            value:
              "• **React** - Library phổ biến nhất\n• **Vue.js** - Dễ học, flexible\n• **Svelte** - Performance tối ưu\n• **Next.js** - React với SSR/SSG",
          },
          {
            name: "🔧 Backend Technologies",
            value:
              "• **Node.js** - JavaScript backend\n• **Express.js** - Web framework cho Node\n• **NestJS** - Enterprise Node.js\n• **FastAPI** - Modern Python API",
          },
        ],
        color: 0x00d4ff,
      },
      mobile: {
        title: "� Mobile Development",
        description: "Phát triển ứng dụng di động đa nền tảng:",
        fields: [
          {
            name: "📲 Cross-Platform",
            value:
              "• **React Native** - JavaScript cho mobile\n• **Flutter** - Dart framework của Google\n• **Ionic** - Web technologies cho mobile",
          },
          {
            name: "🎯 Native Development",
            value:
              "• **Swift** - iOS development\n• **Kotlin** - Android development\n• **Xamarin** - Microsoft C# solution",
          },
        ],
        color: 0x9d2def,
      },
      ai: {
        title: "🤖 AI & Machine Learning",
        description: "Trí tuệ nhân tạo và học máy - xu hướng hot nhất:",
        fields: [
          {
            name: "🧠 Popular Frameworks",
            value:
              "• **PyTorch** - Research và production\n• **TensorFlow** - Google's ML platform\n• **Scikit-learn** - Classical ML\n• **Hugging Face** - NLP và transformers",
          },
          {
            name: "📊 Key Areas",
            value:
              "• **Large Language Models (LLMs)**\n• **Computer Vision**\n• **Natural Language Processing**\n• **Reinforcement Learning**",
          },
        ],
        color: 0x00ff00,
      },
      devops: {
        title: "☁️ DevOps & Cloud",
        description: "Infrastructure, deployment và cloud computing:",
        fields: [
          {
            name: "☁️ Cloud Platforms",
            value:
              "• **AWS** - Market leader\n• **Azure** - Microsoft cloud\n• **Google Cloud** - AI/ML focused\n• **Vercel** - Frontend deployment",
          },
          {
            name: "� DevOps Tools",
            value:
              "• **Docker** - Containerization\n• **Kubernetes** - Container orchestration\n• **GitHub Actions** - CI/CD\n• **Terraform** - Infrastructure as Code",
          },
        ],
        color: 0xffb000,
      },
      security: {
        title: "🔒 Cybersecurity",
        description: "Bảo mật thông tin và an ninh mạng:",
        fields: [
          {
            name: "�️ Security Areas",
            value:
              "• **Web Application Security**\n• **Network Security**\n• **Cloud Security**\n• **Mobile Security**",
          },
          {
            name: "🔧 Security Tools",
            value:
              "• **OWASP Top 10** - Web vulnerabilities\n• **Burp Suite** - Web security testing\n• **Nmap** - Network scanning\n• **Wireshark** - Network analysis",
          },
        ],
        color: 0xff4444,
      },
    };

    const categoryData = categories[category];
    if (!categoryData) {
      return await interaction.editReply({
        content: "❌ Danh mục không tồn tại!",
      });
    }

    const embed = new EmbedBuilder()
      .setTitle(categoryData.title)
      .setDescription(categoryData.description)
      .setColor(categoryData.color)
      .setFooter({ text: "TechUp Bot • Cập nhật kiến thức công nghệ" })
      .setTimestamp();

    categoryData.fields.forEach((field) => {
      embed.addFields({
        name: field.name,
        value: field.value,
        inline: false,
      });
    });

    await interaction.editReply({ embeds: [embed] });
  },
};
