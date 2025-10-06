# 🚀 Hướng Dẫn Setup Chi Tiết - TechUp Bot

## 📋 Checklist Chuẩn Bị

- [ ] Node.js >= 18.0.0
- [ ] npm hoặc yarn
- [ ] MongoDB (local hoặc Atlas)
- [ ] Discord Developer Account
- [ ] Google AI Studio Account (cho Gemini API)

## 🔧 Hướng Dẫn Setup Từng Bước

### 1. Setup MongoDB

#### Option A: MongoDB Local

```bash
# Ubuntu/Debian
sudo apt-get install -y mongodb

# macOS với Homebrew
brew install mongodb/brew/mongodb-community

# Khởi động MongoDB
sudo systemctl start mongodb  # Linux
brew services start mongodb-community  # macOS
```

#### Option B: MongoDB Atlas (Cloud)

1. Đăng ký tại [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Tạo cluster miễn phí
3. Tạo database user
4. Whitelist IP address
5. Copy connection string

### 2. Tạo Discord Bot

1. Vào [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application"
3. Đặt tên bot và tạo
4. Vào tab "Bot":
   - Click "Add Bot"
   - Copy **Token** (giữ bí mật!)
   - Bật "Message Content Intent"
5. Vào tab "General Information":
   - Copy **Application ID**
6. Vào tab "OAuth2" > "URL Generator":
   - Scopes: `bot`, `applications.commands`
   - Bot Permissions: `Send Messages`, `Use Slash Commands`, `Embed Links`, `Read Message History`
   - Copy URL và invite bot vào server

### 3. Tạo Gemini API Key

1. Vào [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Đăng nhập với Google account
3. Click "Create API Key"
4. Copy API key (giữ bí mật!)

### 4. Cấu Hình Bot

1. **Clone và cài đặt:**

```bash
git clone <repository-url>
cd TechUp
npm install
```

2. **Setup môi trường:**

```bash
# Chạy script tự động
./setup.sh

# Hoặc thủ công
cp .env.example .env
```

3. **Cập nhật file .env:**

```env
DISCORD_TOKEN=your_actual_bot_token
APPLICATION_ID=your_actual_application_id
GUILD_ID=your_server_id_optional
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URI=mongodb://localhost:27017/techup-bot
TECH_CHANNEL_ID=your_channel_id_for_auto_posts
```

### 5. Lấy IDs Cần Thiết

#### Guild ID (Server ID):

1. Bật Developer Mode trong Discord (Settings > Advanced > Developer Mode)
2. Right-click vào server name → Copy Server ID

#### Channel ID:

1. Right-click vào channel → Copy Channel ID

### 6. Test Bot

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 🔍 Troubleshooting

### Bot không khởi động

- ✅ Kiểm tra DISCORD_TOKEN đúng
- ✅ Kiểm tra MongoDB đang chạy
- ✅ Kiểm tra Node.js version >= 18

### Slash commands không hiện

- ✅ Kiểm tra APPLICATION_ID đúng
- ✅ Bot có permission trong server
- ✅ Đợi Discord sync commands (có thể mất 1 giờ)

### AI features không hoạt động

- ✅ Kiểm tra GEMINI_API_KEY đúng
- ✅ Kiểm tra quota Gemini API
- ✅ Sử dụng `/ai-features status` để check

### Database lỗi

- ✅ MongoDB đang chạy
- ✅ Connection string đúng format
- ✅ Network access (nếu dùng Atlas)

## 📊 Monitoring

### Logs

```bash
# Xem logs real-time
npm run dev

# Production logs
journalctl -u techup-bot -f  # nếu dùng systemd
```

### Health Checks

- `/ping` - Kiểm tra bot latency
- `/ai-features status` - Kiểm tra AI service
- MongoDB Compass để monitor database

## 🚀 Production Deployment

### Sử dụng PM2

```bash
npm install -g pm2
pm2 start src/index.js --name techup-bot
pm2 startup  # Auto start on boot
pm2 save
```

### Sử dụng Docker

```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --only=production
COPY . .
CMD ["npm", "start"]
```

```bash
docker build -t techup-bot .
docker run -d --env-file .env techup-bot
```

### Sử dụng systemd (Linux)

```bash
# Script setup.sh sẽ tự tạo service file
sudo systemctl enable techup-bot
sudo systemctl start techup-bot
```

## 🔐 Security Best Practices

1. **Không commit .env file**
2. **Sử dụng environment variables trong production**
3. **Rotate API keys định kỳ**
4. **MongoDB authentication**
5. **Firewall rules**

## 📈 Scaling

### Horizontal Scaling

- Sử dụng Discord sharding
- Load balancer cho multiple instances
- Shared MongoDB cluster

### Performance Optimization

- Redis caching
- Database indexing
- Rate limiting
- CDN for media assets

## 🆘 Support

Nếu gặp vấn đề:

1. Check logs chi tiết
2. Tạo issue trên GitHub với logs
3. Join Discord server support
4. Email: support@techupbot.com

---

**Happy Coding! 🎉**
