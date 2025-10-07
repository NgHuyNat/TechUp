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
      env_staging: {
        NODE_ENV: "staging",
      },
      env_development: {
        NODE_ENV: "development",
      },
      error_file: "./logs/err.log",
      out_file: "./logs/out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs: true,
      restart_delay: 3000,
      min_uptime: "10s",
      max_restarts: 10,
      exp_backoff_restart_delay: 100,
    },
    {
      name: "techup-bot-staging",
      script: "./src/index.js",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "staging",
      },
      error_file: "./logs/staging-err.log",
      out_file: "./logs/staging-out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs: true,
      restart_delay: 3000,
    },
  ],

  deploy: {
    production: {
      user: "deploy",
      host: "your-server-ip",
      ref: "origin/main",
      repo: "git@github.com:NgHuyNat/TechUp.git",
      path: "/var/www/techup-bot",
      "pre-deploy-local": "",
      "post-deploy":
        "npm install && pm2 reload ecosystem.config.js --env production",
      "pre-setup": "",
    },
    staging: {
      user: "deploy",
      host: "your-staging-server-ip",
      ref: "origin/develop",
      repo: "git@github.com:NgHuyNat/TechUp.git",
      path: "/var/www/techup-bot-staging",
      "pre-deploy-local": "",
      "post-deploy":
        "npm install && pm2 reload ecosystem.config.js --env staging",
      "pre-setup": "",
    },
  },
};
