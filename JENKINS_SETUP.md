# 🔧 Hướng dẫn Setup Jenkins CI/CD cho TechUp Bot

## 📋 Mục lục

1. [Cài đặt Jenkins](#cài-đặt-jenkins)
2. [Cấu hình Jenkins](#cấu-hình-jenkins)
3. [Tạo Credentials](#tạo-credentials)
4. [Tạo Pipeline Job](#tạo-pipeline-job)
5. [Cấu hình Webhook](#cấu-hình-webhook)
6. [Testing Pipeline](#testing-pipeline)

## 📦 Cài đặt Jenkins

### Option 1: Cài đặt trên Ubuntu/Debian

```bash
# Update package index
sudo apt update

# Install Java (Jenkins requirement)
sudo apt install openjdk-11-jdk -y

# Add Jenkins repository
wget -q -O - https://pkg.jenkins.io/debian-stable/jenkins.io.key | sudo apt-key add -
sudo sh -c 'echo deb https://pkg.jenkins.io/debian-stable binary/ > /etc/apt/sources.list.d/jenkins.list'

# Install Jenkins
sudo apt update
sudo apt install jenkins -y

# Start Jenkins
sudo systemctl start jenkins
sudo systemctl enable jenkins

# Get initial admin password
sudo cat /var/lib/jenkins/secrets/initialAdminPassword
```

### Option 2: Chạy Jenkins bằng Docker

```bash
# Pull Jenkins image
docker pull jenkins/jenkins:lts

# Run Jenkins container
docker run -d \
  --name jenkins \
  -p 8080:8080 -p 50000:50000 \
  -v jenkins_home:/var/jenkins_home \
  -v /var/run/docker.sock:/var/run/docker.sock \
  jenkins/jenkins:lts

# Get initial admin password
docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
```

### Truy cập Jenkins

Mở trình duyệt và vào: `http://localhost:8080`

## ⚙️ Cấu hình Jenkins

### 1. Setup ban đầu

1. Nhập initial admin password
2. Chọn "Install suggested plugins"
3. Tạo admin user
4. Cấu hình Jenkins URL

### 2. Cài đặt Plugins cần thiết

Vào **Manage Jenkins** > **Manage Plugins** > **Available**, tìm và cài đặt:

- ✅ **NodeJS Plugin** - Để chạy Node.js projects
- ✅ **Docker Pipeline** - Để build Docker images
- ✅ **Git Plugin** - Để clone repository
- ✅ **Pipeline** - Để chạy Jenkinsfile
- ✅ **Discord Notifier** - Để gửi thông báo Discord
- ✅ **Credentials Binding** - Để quản lý secrets
- ✅ **Blue Ocean** (Optional) - UI đẹp hơn cho pipeline

### 3. Cấu hình Node.js

1. Vào **Manage Jenkins** > **Global Tool Configuration**
2. Tìm section **NodeJS**
3. Click **Add NodeJS**
   - Name: `NodeJS 18`
   - Version: `NodeJS 18.0.0` hoặc cao hơn
   - Install automatically: ✅
4. Click **Save**

### 4. Cấu hình Docker (nếu dùng)

1. Vào **Manage Jenkins** > **Global Tool Configuration**
2. Tìm section **Docker**
3. Click **Add Docker**
   - Name: `docker`
   - Install automatically: ✅
4. Click **Save**

## 🔐 Tạo Credentials

Vào **Manage Jenkins** > **Manage Credentials** > **(global)** > **Add Credentials**

### 1. Discord Bot Token

- Kind: `Secret text`
- Secret: `your_discord_bot_token`
- ID: `discord-bot-token`
- Description: `Discord Bot Token for TechUp`

### 2. Gemini API Key

- Kind: `Secret text`
- Secret: `your_gemini_api_key`
- ID: `gemini-api-key`
- Description: `Google Gemini API Key`

### 3. MongoDB URI

- Kind: `Secret text`
- Secret: `mongodb://localhost:27017/techup-bot`
- ID: `mongodb-uri`
- Description: `MongoDB Connection String`

### 4. Discord Webhook URL (cho thông báo)

- Kind: `Secret text`
- Secret: `your_discord_webhook_url`
- ID: `discord-webhook-url`
- Description: `Discord Webhook for CI/CD notifications`

Để tạo Discord Webhook:

1. Vào Discord Server Settings > Integrations > Webhooks
2. Click "New Webhook"
3. Đặt tên "Jenkins CI/CD"
4. Chọn channel để nhận thông báo
5. Copy Webhook URL

### 5. Git Credentials (nếu repo private)

- Kind: `Username with password`
- Username: `your_git_username`
- Password: `your_git_token`
- ID: `git-credentials`
- Description: `Git credentials`

## 🚀 Tạo Pipeline Job

### 1. Tạo Job mới

1. Click **New Item**
2. Nhập tên: `TechUp-Discord-Bot`
3. Chọn **Pipeline**
4. Click **OK**

### 2. Cấu hình Pipeline

#### General Section:

- ✅ GitHub project: `https://github.com/NgHuyNat/TechUp`
- ✅ Discard old builds: Keep last 10 builds

#### Build Triggers:

- ✅ **GitHub hook trigger for GITScm polling** (cho auto trigger từ GitHub)
- ✅ **Poll SCM**: `H/5 * * * *` (check mỗi 5 phút)

#### Pipeline Section:

- Definition: `Pipeline script from SCM`
- SCM: `Git`
- Repository URL: `https://github.com/NgHuyNat/TechUp.git`
- Credentials: Chọn git credentials (nếu repo private)
- Branch Specifier: `*/main` (hoặc `*/develop` cho staging)
- Script Path: `Jenkinsfile`

### 3. Advanced Options (Optional)

#### Cấu hình Multi-branch Pipeline:

Để tự động build cho nhiều branch:

1. Tạo **New Item** > **Multibranch Pipeline**
2. Add source: GitHub
3. Cấu hình repository
4. Behaviors: Discover branches
5. Save

## 🔗 Cấu hình Webhook

### Setup GitHub Webhook:

1. Vào GitHub repository: Settings > Webhooks > Add webhook
2. Payload URL: `http://your-jenkins-server:8080/github-webhook/`
3. Content type: `application/json`
4. Which events: `Just the push event`
5. Active: ✅
6. Add webhook

### Test Webhook:

```bash
# Push một commit để test
git commit --allow-empty -m "Test Jenkins webhook"
git push origin main
```

## 🧪 Testing Pipeline

### 1. Chạy Pipeline thủ công

1. Vào Job `TechUp-Discord-Bot`
2. Click **Build Now**
3. Xem progress trong **Console Output**

### 2. Kiểm tra từng Stage

Pipeline sẽ chạy qua các stages:

- ✅ Checkout
- ✅ Install Dependencies
- ✅ Lint & Code Quality
- ✅ Run Tests
- ✅ Security Scan
- ✅ Build Docker Image (nếu branch main)
- ✅ Deploy to Staging (nếu branch develop)
- ✅ Deploy to Production (nếu branch main, cần approve)
- ✅ Health Check

### 3. Kiểm tra Notifications

Sau khi pipeline chạy xong, check Discord channel đã nhận được thông báo chưa.

## 🛠️ Cấu hình PM2 (cho Deployment)

### Cài đặt PM2 trên server:

```bash
# Install PM2 globally
npm install -g pm2

# Setup PM2 startup script
pm2 startup
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u your_username --hp /home/your_username

# Save PM2 process list
pm2 save
```

### Cấu hình PM2 Ecosystem (Optional):

Tạo file `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [
    {
      name: "techup-bot",
      script: "./src/index.js",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
      },
      error_file: "logs/err.log",
      out_file: "logs/out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
    },
  ],
};
```

## 📊 Monitoring

### View Build History:

- Vào Job > **Build History**
- Click vào build number để xem chi tiết
- **Console Output** để xem logs

### Blue Ocean UI:

- Cài đặt Blue Ocean plugin
- Vào `http://your-jenkins:8080/blue`
- View pipeline visually

## 🔧 Troubleshooting

### Lỗi thường gặp:

#### 1. Permission denied khi build Docker

```bash
# Add Jenkins user to docker group
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
```

#### 2. Node modules not found

```bash
# Đảm bảo NodeJS plugin được cài và cấu hình đúng
# Check Global Tool Configuration
```

#### 3. Deploy failed

```bash
# Check PM2 status
pm2 status

# Check logs
pm2 logs techup-bot
```

#### 4. Webhook không trigger

- Check GitHub webhook delivery status
- Kiểm tra Jenkins có public IP
- Hoặc dùng ngrok để expose Jenkins local

```bash
# Install ngrok
npm install -g ngrok

# Expose Jenkins
ngrok http 8080

# Use ngrok URL in GitHub webhook
```

## 📝 Environment Variables

Đảm bảo server deployment có các environment variables:

```bash
# On deployment server, create .env file
cat > .env << EOF
DISCORD_TOKEN=your_token
APPLICATION_ID=your_app_id
GUILD_ID=your_guild_id
GEMINI_API_KEY=your_api_key
MONGODB_URI=mongodb://localhost:27017/techup-bot
TECH_CHANNEL_ID=your_channel_id
UPDATE_INTERVAL=60
EOF
```

## 🎯 Best Practices

1. ✅ Always test trên branch `develop` trước khi merge vào `main`
2. ✅ Sử dụng manual approval cho production deployment
3. ✅ Backup database trước khi deploy
4. ✅ Monitor bot sau khi deploy
5. ✅ Keep Jenkins và plugins updated
6. ✅ Secure Jenkins với SSL/TLS
7. ✅ Regular backup Jenkins configuration

## 🔄 CI/CD Workflow

```
Developer commits code
        ↓
GitHub Webhook triggers Jenkins
        ↓
Jenkins runs pipeline
        ↓
[develop branch] → Deploy to Staging
[main branch]    → Deploy to Production (with approval)
        ↓
Health check
        ↓
Notify team via Discord
```

---

**🎉 Happy Deploying!**
