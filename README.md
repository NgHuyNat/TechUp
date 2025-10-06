# TechUp Discord Bot 🤖

Bot Discord chuyên cập nhật tin tức công nghệ, xu hướng mới và tips lập trình cho developer.

## ✨ Tính năng chính

### 📰 Tin tức công nghệ

- Tự động cập nhật tin tức từ TechCrunch, Ars Technica, The Verge, Hacker News
- Tìm kiếm tin tức theo từ khóa
- Lọc tin tức theo chủ đề quan tâm

### 📈 Xu hướng công nghệ

- Theo dõi các công nghệ đang trending
- Thống kê độ phổ biến của framework/library
- Cảnh báo về công nghệ mới nổi

### 💡 Tips lập trình

- Tips hàng ngày về best practices
- Hướng dẫn theo ngôn ngữ lập trình
- Chia sẻ kiến thức từ cộng đồng

### ⚙️ Tính năng khác

- Thiết lập sở thích cá nhân
- Thông báo tự động
- Hệ thống lập lịch thông minh

## 🚀 Cài đặt và sử dụng

### Yêu cầu hệ thống

- Node.js 18.0.0 trở lên
- npm hoặc yarn
- Discord Bot Token

### 1. Clone repository

```bash
git clone <repository-url>
cd TechUp
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Cấu hình environment

Sao chép `.env.example` thành `.env` và điền thông tin:

```env
# Discord Bot Token (https://discord.com/developers/applications)
DISCORD_TOKEN=your_discord_bot_token_here

# Discord Application ID
APPLICATION_ID=your_application_id_here

# Guild ID (Server ID) cho slash commands (optional, để trống cho global commands)
GUILD_ID=your_guild_id_here

# Google Gemini API Key (https://makersuite.google.com/app/apikey)
GEMINI_API_KEY=your_gemini_api_key_here

# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/techup-bot

# Channel ID để post tin tự động
TECH_CHANNEL_ID=your_tech_channel_id_here

# Interval cập nhật tin tức (phút)
UPDATE_INTERVAL=60
```

### 4. Tạo Discord Application

1. Vào [Discord Developer Portal](https://discord.com/developers/applications)
2. Tạo "New Application"
3. Vào tab "Bot" và tạo bot token
4. Copy token vào file `.env`
5. Vào tab "OAuth2" > "URL Generator"
6. Chọn scopes: `bot`, `applications.commands`
7. Chọn bot permissions: `Send Messages`, `Use Slash Commands`, `Embed Links`
8. Copy URL và invite bot vào server

### 5. Chạy bot

```bash
# Development mode với auto-reload
npm run dev

# Production mode
npm start
```

## 📝 Lệnh bot

### Lệnh cơ bản

- `/help` - Hiển thị hướng dẫn sử dụng
- `/ping` - Kiểm tra độ trễ bot

### Lệnh tin tức

- `/tech-news` - Lấy tin tức công nghệ mới nhất
- `/tech-news search:<từ khóa>` - Tìm kiếm tin tức
- `/tech-trends` - Xem xu hướng công nghệ hot

### Lệnh học tập

- `/programming-tip` - Nhận tips lập trình ngẫu nhiên
- `/programming-tip language:<ngôn ngữ>` - Tips theo ngôn ngữ cụ thể

### Lệnh cá nhân hóa

- `/preferences set topics:<chủ đề>` - Thiết lập sở thích
- `/preferences view` - Xem sở thích hiện tại
- `/preferences clear` - Xóa sở thích

## 🛠️ Cấu trúc dự án

```
TechUp/
├── src/
│   ├── commands/          # Slash commands
│   ├── events/           # Discord events
│   ├── services/         # Business logic
│   ├── database/         # Database operations
│   ├── utils/           # Utilities
│   └── index.js         # Entry point
├── package.json
├── .env.example
└── README.md
```

## 🔧 Tùy chỉnh

### Thêm nguồn tin tức mới

Chỉnh sửa `src/services/techNewsService.js`:

```javascript
this.sources = [
  // Thêm nguồn tin mới
  {
    name: "Tên nguồn",
    url: "https://example.com/feed.xml",
    color: 0x000000,
  },
];
```

### Thêm programming tips

Chỉnh sửa database hoặc thêm vào `src/database/database.js`:

```javascript
const sampleTips = [
  {
    title: "Tip mới",
    content: "Nội dung tip...",
    language: "JavaScript",
    difficulty: "Beginner",
    tags: "tag1,tag2",
  },
];
```

### Thêm lệnh mới

Tạo file mới trong `src/commands/`:

```javascript
import { SlashCommandBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("command-name")
    .setDescription("Command description"),

  async execute(interaction) {
    // Command logic
  },
};
```

## 📊 Monitoring và Logging

Bot tự động log các hoạt động:

- ✅ Thành công
- ⚠️ Cảnh báo
- ❌ Lỗi
- 🔄 Tiến trình

## 🤝 Contributing

1. Fork repository
2. Tạo feature branch: `git checkout -b feature/AmazingFeature`
3. Commit changes: `git commit -m 'Add AmazingFeature'`
4. Push to branch: `git push origin feature/AmazingFeature`
5. Mở Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

## 🆘 Support

Gặp lỗi hoặc cần hỗ trợ:

- Tạo issue trên GitHub
- Liên hệ qua Discord
- Email: your-email@example.com

## 🎯 Roadmap

- [x] ~~AI-powered content summarization~~ ✅ **Hoàn thành với Gemini AI**
- [x] ~~MongoDB database~~ ✅ **Hoàn thành**
- [ ] Integration với GitHub API để theo dõi trending repos
- [ ] Multi-language support
- [ ] Web dashboard cho quản lý
- [ ] Integration với Slack, Telegram
- [ ] Advanced AI features (code generation, bug detection)
- [ ] Voice commands support
- [ ] Real-time collaborative coding tips

---

**Made with ❤️ for the developer community**
