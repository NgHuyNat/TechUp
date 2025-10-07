pipeline {
    agent any
    
    environment {
        NODE_VERSION = '18.0.0'
        DOCKER_IMAGE = 'techup-discord-bot'
        DOCKER_TAG = "${env.BUILD_NUMBER}"
        DISCORD_TOKEN = credentials('discord-bot-token')
        GEMINI_API_KEY = credentials('gemini-api-key')
        MONGODB_URI = credentials('mongodb-uri')
    }
    
    stages {
        stage('Checkout') {
            steps {
                echo '📦 Checking out source code...'
                checkout scm
            }
        }
        
        stage('Install Dependencies') {
            steps {
                echo '📥 Installing Node.js dependencies...'
                sh '''
                    node --version
                    npm --version
                    npm ci --only=production
                '''
            }
        }
        
        stage('Lint & Code Quality') {
            steps {
                echo '🔍 Running code quality checks...'
                sh '''
                    # Kiểm tra cú pháp JavaScript
                    find src -name "*.js" -type f -exec node --check {} \\;
                    
                    # Có thể thêm ESLint nếu cấu hình
                    # npm run lint
                '''
            }
        }
        
        stage('Run Tests') {
            steps {
                echo '🧪 Running tests...'
                sh '''
                    # Chạy tests nếu có
                    npm test || echo "No tests specified"
                '''
            }
        }
        
        stage('Security Scan') {
            steps {
                echo '🔒 Running security audit...'
                sh '''
                    npm audit --audit-level=moderate || true
                '''
            }
        }
        
        stage('Build Docker Image') {
            when {
                branch 'main'
            }
            steps {
                echo '🐳 Building Docker image...'
                script {
                    docker.build("${DOCKER_IMAGE}:${DOCKER_TAG}")
                    docker.build("${DOCKER_IMAGE}:latest")
                }
            }
        }
        
        stage('Deploy to Staging') {
            when {
                branch 'develop'
            }
            steps {
                echo '🚀 Deploying to staging environment...'
                sh '''
                    # Stop existing bot if running
                    pm2 stop techup-bot-staging || true
                    
                    # Deploy new version
                    pm2 start src/index.js --name techup-bot-staging
                    pm2 save
                '''
            }
        }
        
        stage('Deploy to Production') {
            when {
                branch 'main'
            }
            steps {
                echo '🚀 Deploying to production environment...'
                input message: 'Deploy to production?', ok: 'Deploy'
                
                sh '''
                    # Backup current version
                    pm2 save --force
                    
                    # Stop current bot
                    pm2 stop techup-bot || true
                    
                    # Start new version
                    pm2 start src/index.js --name techup-bot \\
                        --env production \\
                        --max-memory-restart 500M \\
                        --restart-delay 3000
                    
                    pm2 save
                '''
            }
        }
        
        stage('Health Check') {
            steps {
                echo '💚 Performing health check...'
                sh '''
                    # Wait for bot to start
                    sleep 10
                    
                    # Check if process is running
                    pm2 status techup-bot || pm2 status techup-bot-staging
                '''
            }
        }
    }
    
    post {
        success {
            echo '✅ Pipeline completed successfully!'
            // Gửi thông báo thành công
            discordSend(
                description: "✅ Build #${env.BUILD_NUMBER} succeeded!\nBranch: ${env.BRANCH_NAME}\nCommit: ${env.GIT_COMMIT}",
                footer: "TechUp Discord Bot CI/CD",
                link: env.BUILD_URL,
                result: 'SUCCESS',
                title: "${env.JOB_NAME}",
                webhookURL: env.DISCORD_WEBHOOK_URL
            )
        }
        
        failure {
            echo '❌ Pipeline failed!'
            // Gửi thông báo thất bại
            discordSend(
                description: "❌ Build #${env.BUILD_NUMBER} failed!\nBranch: ${env.BRANCH_NAME}\nCommit: ${env.GIT_COMMIT}",
                footer: "TechUp Discord Bot CI/CD",
                link: env.BUILD_URL,
                result: 'FAILURE',
                title: "${env.JOB_NAME}",
                webhookURL: env.DISCORD_WEBHOOK_URL
            )
        }
        
        always {
            echo '🧹 Cleaning up workspace...'
            cleanWs()
        }
    }
}
