#!/bin/bash

echo "🚀 TechUp Discord Bot Setup Script"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if Node.js is installed
check_nodejs() {
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        print_status "Node.js đã cài đặt: $NODE_VERSION"
        
        # Check if version is >= 18
        MAJOR_VERSION=$(echo $NODE_VERSION | cut -d'.' -f1 | cut -d'v' -f2)
        if [ "$MAJOR_VERSION" -lt 18 ]; then
            print_warning "Node.js version cần >= 18.0.0. Hiện tại: $NODE_VERSION"
            print_info "Vui lòng cập nhật Node.js: https://nodejs.org/"
        fi
    else
        print_error "Node.js chưa được cài đặt!"
        print_info "Tải tại: https://nodejs.org/"
        exit 1
    fi
}

# Check if npm is installed
check_npm() {
    if command -v npm &> /dev/null; then
        NPM_VERSION=$(npm --version)
        print_status "npm đã cài đặt: v$NPM_VERSION"
    else
        print_error "npm chưa được cài đặt!"
        exit 1
    fi
}

# Check if MongoDB is running
check_mongodb() {
    print_info "Kiểm tra MongoDB..."
    
    # Try to connect to MongoDB
    if command -v mongosh &> /dev/null; then
        if mongosh --eval "db.adminCommand('ping')" --quiet &> /dev/null; then
            print_status "MongoDB đang chạy"
        else
            print_warning "MongoDB không kết nối được"
            print_info "Hướng dẫn cài MongoDB:"
            print_info "1. Local: https://docs.mongodb.com/manual/installation/"
            print_info "2. MongoDB Atlas: https://www.mongodb.com/atlas"
        fi
    else
        print_warning "MongoDB shell (mongosh) chưa cài đặt"
        print_info "Hoặc sử dụng MongoDB Atlas cloud service"
    fi
}

# Install dependencies
install_dependencies() {
    print_info "Cài đặt dependencies..."
    
    if npm install; then
        print_status "Đã cài đặt dependencies thành công"
    else
        print_error "Lỗi cài đặt dependencies"
        exit 1
    fi
}

# Setup environment file
setup_env() {
    if [ ! -f ".env" ]; then
        print_info "Tạo file .env từ .env.example..."
        cp .env.example .env
        print_status "Đã tạo file .env"
        print_warning "Vui lòng cập nhật các thông tin sau trong file .env:"
        echo ""
        echo "1. DISCORD_TOKEN - Bot token từ Discord Developer Portal"
        echo "2. APPLICATION_ID - Application ID từ Discord"
        echo "3. GUILD_ID - Server ID (optional, cho development)"
        echo "4. GEMINI_API_KEY - API key từ Google AI Studio"
        echo "5. MONGODB_URI - Connection string MongoDB"
        echo "6. TECH_CHANNEL_ID - Channel ID để bot post tin tự động"
        echo ""
    else
        print_status "File .env đã tồn tại"
    fi
}

# Create systemd service (Linux only)
create_systemd_service() {
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        print_info "Tạo systemd service? (y/n)"
        read -r CREATE_SERVICE
        
        if [[ $CREATE_SERVICE == "y" || $CREATE_SERVICE == "Y" ]]; then
            CURRENT_DIR=$(pwd)
            SERVICE_FILE="[Unit]
Description=TechUp Discord Bot
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$CURRENT_DIR
ExecStart=/usr/bin/node src/index.js
Restart=on-failure
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target"

            echo "$SERVICE_FILE" | sudo tee /etc/systemd/system/techup-bot.service > /dev/null
            sudo systemctl daemon-reload
            print_status "Đã tạo systemd service: techup-bot.service"
            print_info "Sử dụng: sudo systemctl start/stop/enable techup-bot"
        fi
    fi
}

# Main setup process
main() {
    echo ""
    print_info "Bắt đầu kiểm tra hệ thống..."
    
    check_nodejs
    check_npm
    check_mongodb
    
    echo ""
    install_dependencies
    
    echo ""
    setup_env
    
    echo ""
    create_systemd_service
    
    echo ""
    print_status "Setup hoàn tất!"
    echo ""
    print_info "Các bước tiếp theo:"
    echo "1. Cập nhật file .env với thông tin bot"
    echo "2. Tạo Discord bot tại: https://discord.com/developers/applications"
    echo "3. Lấy Gemini API key tại: https://makersuite.google.com/app/apikey"
    echo "4. Chạy bot: npm start hoặc npm run dev"
    echo ""
    print_info "Tài liệu chi tiết: README.md"
}

# Run main function
main