# 🚀 Quick Start - Chạy Jenkins CI/CD

## 📌 TL;DR - Chạy Nhanh

### Option 1: Chạy Jenkins với Docker (Khuyên dùng - Nhanh nhất)

```bash
# 1. Chạy Jenkins container
docker run -d \
  --name jenkins \
  -p 8080:8080 -p 50000:50000 \
  -v jenkins_home:/var/jenkins_home \
  -v /var/run/docker.sock:/var/run/docker.sock \
  --user root \
  jenkins/jenkins:lts

# 2. Lấy password ban đầu (đợi ~30 giây)
docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword

# 3. Mở trình duyệt
xdg-open http://localhost:8080
```

### Option 2: Chạy Bot Trực Tiếp (Không cần Jenkins)

```bash
# 1. Cài dependencies
npm install

# 2. Copy file .env
cp .env.example .env

# 3. Chỉnh sửa .env với token của bạn
nano .env
# Hoặc
code .env

# 4. Chạy bot
npm start

# Hoặc chạy development mode
npm run dev
```

### Option 3: Chạy với Docker Compose

```bash
# 1. Setup .env file
cp .env.example .env
nano .env  # Điền thông tin

# 2. Chạy
docker-compose up -d

# 3. Xem logs
docker-compose logs -f techup-bot

# 4. Dừng
docker-compose down
```

---

## 📋 Hướng Dẫn Chi Tiết

### A. Setup Jenkins (Lần đầu tiên)

#### Bước 1: Khởi động Jenkins

```bash
# Chạy Jenkins container
docker run -d \
  --name jenkins \
  -p 8080:8080 -p 50000:50000 \
  -v jenkins_home:/var/jenkins_home \
  -v /var/run/docker.sock:/var/run/docker.sock \
  --user root \
  jenkins/jenkins:lts

# Kiểm tra Jenkins đã chạy chưa
docker ps | grep jenkins

# Xem logs nếu cần
docker logs -f jenkins
```

#### Bước 2: Truy cập Jenkins

```bash
# Lấy password
docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword

# Copy password và mở browser
xdg-open http://localhost:8080
```

Hoặc mở trình duyệt thủ công: **http://localhost:8080**

#### Bước 3: Setup Jenkins UI

1. **Paste password** vào ô "Administrator password"
2. Chọn **"Install suggested plugins"** ← Đợi plugins cài xong (~5 phút)
3. **Tạo Admin User**:
   - Username: `admin`
   - Password: `admin123` (hoặc password bạn muốn)
   - Full name: `Admin`
   - Email: `your-email@example.com`
4. Click **"Save and Continue"**
5. Jenkins URL: Giữ nguyên `http://localhost:8080/`
6. Click **"Save and Finish"** → **"Start using Jenkins"**

#### Bước 4: Cài Plugins Cần Thiết

1. Vào **"Manage Jenkins"** (menu trái)
2. Click **"Manage Plugins"**
3. Tab **"Available plugins"**
4. Tìm và tick các plugins sau:
   - ✅ `NodeJS Plugin`
   - ✅ `Docker Pipeline`
   - ✅ `Discord Notifier`
   - ✅ `Pipeline`
   - ✅ `Git Plugin`
5. Click **"Install without restart"**
6. Đợi cài xong → Click **"Go back to the top page"**

#### Bước 5: Cấu hình Node.js

1. Vào **"Manage Jenkins"** → **"Global Tool Configuration"**
2. Scroll xuống section **"NodeJS installations"**
3. Click **"Add NodeJS"**
4. Điền:
   - Name: `NodeJS 18`
   - Install automatically: ✅ (check)
   - Version: Chọn `NodeJS 18.x.x` (bất kỳ version 18 nào)
5. Click **"Save"**

#### Bước 6: Tạo Credentials

1. Vào **"Manage Jenkins"** → **"Manage Credentials"**
2. Click **(global)** → **"Add Credentials"**

**Tạo 3 credentials sau:**

**Credential 1: Discord Bot Token**

- Kind: `Secret text`
- Secret: `YOUR_DISCORD_BOT_TOKEN` ← Lấy từ Discord Developer Portal
- ID: `discord-bot-token`
- Description: `Discord Bot Token`
- Click **"Create"**

**Credential 2: Gemini API Key**

- Kind: `Secret text`
- Secret: `YOUR_GEMINI_API_KEY` ← Lấy từ Google AI Studio
- ID: `gemini-api-key`
- Description: `Gemini API Key`
- Click **"Create"**

**Credential 3: MongoDB URI**

- Kind: `Secret text`
- Secret: `mongodb://localhost:27017/techup-bot`
- ID: `mongodb-uri`
- Description: `MongoDB Connection String`
- Click **"Create"**

#### Bước 7: Tạo Pipeline Job

1. Về trang chủ Jenkins → Click **"New Item"**
2. Nhập tên: `TechUp-Bot`
3. Chọn **"Pipeline"**
4. Click **"OK"**

5. Trong trang cấu hình:

   **General:**

   - Description: `TechUp Discord Bot CI/CD Pipeline`

   **Build Triggers:**

   - ✅ Check: **"Poll SCM"**
   - Schedule: `H/5 * * * *` (check mỗi 5 phút)

   **Pipeline:**

   - Definition: Chọn **"Pipeline script from SCM"**
   - SCM: **Git**
   - Repository URL: `https://github.com/NgHuyNat/TechUp.git`
   - Credentials: _(none - nếu repo public)_
   - Branch Specifier: `*/main`
   - Script Path: `Jenkinsfile`

6. Click **"Save"**

#### Bước 8: Chạy Pipeline

1. Trong job `TechUp-Bot`, click **"Build Now"**
2. Xem tiến trình trong **"Build History"** bên trái
3. Click vào build number (vd: #1)
4. Click **"Console Output"** để xem logs chi tiết

---

### B. Chạy Bot Không Dùng Jenkins

Nếu bạn chỉ muốn chạy bot để test, không cần CI/CD:

```bash
# 1. Di chuyển vào thư mục project
cd /home/nghuytan/Dev/Bot/TechUp

# 2. Cài dependencies
npm install

# 3. Tạo file .env
cat > .env << EOF
DISCORD_TOKEN=your_bot_token_here
APPLICATION_ID=your_app_id_here
GUILD_ID=your_guild_id_here
GEMINI_API_KEY=your_gemini_api_key_here
MONGODB_URI=mongodb://localhost:27017/techup-bot
TECH_CHANNEL_ID=your_channel_id_here
UPDATE_INTERVAL=60
NODE_ENV=development
EOF

# 4. Sửa token trong .env
nano .env  # Hoặc code .env

# 5. Chạy bot
npm start

# Hoặc chạy development mode (tự restart khi code thay đổi)
npm run dev
```

---

### C. Chạy với PM2 (Production-like)

```bash
# 1. Cài PM2
npm install -g pm2

# 2. Chạy bot với PM2
pm2 start src/index.js --name techup-bot

# 3. Xem status
pm2 status

# 4. Xem logs
pm2 logs techup-bot

# 5. Stop bot
pm2 stop techup-bot

# 6. Restart bot
pm2 restart techup-bot

# 7. Delete bot
pm2 delete techup-bot
```

Hoặc dùng ecosystem file:

```bash
# Chạy với ecosystem config
pm2 start ecosystem.config.js

# Hoặc với environment cụ thể
pm2 start ecosystem.config.js --env production
pm2 start ecosystem.config.js --env staging
```

---

### D. Chạy với Docker Compose (Recommended for Production)

```bash
# 1. Setup environment
cp .env.example .env
nano .env  # Điền thông tin

# 2. Build và chạy
docker-compose up -d

# 3. Xem logs
docker-compose logs -f

# 4. Xem chỉ logs của bot
docker-compose logs -f techup-bot

# 5. Stop
docker-compose down

# 6. Stop và xóa volumes
docker-compose down -v

# 7. Rebuild
docker-compose up -d --build
```

---

## 🔍 Kiểm Tra & Debug

### Kiểm tra Jenkins đang chạy:

```bash
# Check container
docker ps | grep jenkins

# Check port
netstat -tlnp | grep 8080
# Hoặc
lsof -i :8080

# Xem logs
docker logs -f jenkins
```

### Kiểm tra Bot đang chạy:

```bash
# Với PM2
pm2 status
pm2 logs techup-bot

# Với Docker
docker ps | grep techup
docker logs -f techup-discord-bot

# Với Docker Compose
docker-compose ps
docker-compose logs -f techup-bot
```

### Test bot commands:

1. Mở Discord server có bot
2. Gõ `/help` - Xem danh sách lệnh
3. Gõ `/ping` - Test connection
4. Gõ `/tech-news` - Test fetch tin tức

---

## 🐛 Troubleshooting

### Jenkins không start:

```bash
# Xem logs
docker logs jenkins

# Restart container
docker restart jenkins

# Xóa và tạo lại
docker stop jenkins
docker rm jenkins
# Chạy lại command docker run ở trên
```

### Bot không kết nối Discord:

```bash
# Kiểm tra token trong .env
cat .env | grep DISCORD_TOKEN

# Kiểm tra bot có quyền trong Discord server chưa
# - Bot phải được invite với đủ permissions
# - Check tại Discord Developer Portal
```

### Port 8080 bị chiếm:

```bash
# Tìm process đang dùng port 8080
sudo lsof -i :8080

# Kill process
sudo kill -9 <PID>

# Hoặc đổi port Jenkins
docker run -d \
  --name jenkins \
  -p 9090:8080 -p 50000:50000 \
  ...
# Truy cập: http://localhost:9090
```

### MongoDB connection error:

```bash
# Start MongoDB với Docker
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=changeme \
  mongo:6

# Hoặc dùng docker-compose
docker-compose up -d mongodb
```

---

## 📚 Tài Liệu Tham Khảo

- **Chi tiết hơn**: Xem file `JENKINS_SETUP.md`
- **README**: Xem file `README.md`
- **Setup hướng dẫn**: Xem file `SETUP.md`

---

## 🎯 Workflow Tổng Quan

```
1. Code → Push to GitHub
                ↓
2. Jenkins tự động detect (poll SCM)
                ↓
3. Chạy pipeline:
   - Checkout code
   - Install dependencies
   - Run tests
   - Security scan
   - Build Docker image (main branch)
   - Deploy (main/develop branch)
                ↓
4. Bot running! ✅
```

---

## ✅ Checklist

### Để chạy Jenkins CI/CD:

- [ ] Jenkins đã chạy (http://localhost:8080)
- [ ] Plugins đã cài (NodeJS, Docker, Git)
- [ ] Credentials đã tạo (discord-bot-token, gemini-api-key, mongodb-uri)
- [ ] Pipeline job đã tạo (TechUp-Bot)
- [ ] Jenkinsfile có trong repo
- [ ] Chạy build đầu tiên

### Để chạy Bot trực tiếp:

- [ ] Node.js đã cài (version 18+)
- [ ] Dependencies đã install (`npm install`)
- [ ] File .env đã tạo với đầy đủ tokens
- [ ] MongoDB đang chạy (nếu cần)
- [ ] Bot đã được invite vào Discord server

---

**🎉 Done! Bot của bạn sẽ chạy ngay!**

Có vấn đề gì hỏi ngay nhé! 😊
