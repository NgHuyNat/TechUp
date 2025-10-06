import { Client, GatewayIntentBits, Collection } from "discord.js";
import { config } from "dotenv";
import { fileURLToPath, pathToFileURL } from "url";
import { dirname, join } from "path";
import { readdirSync } from "fs";
import cron from "node-cron";
import { TechNewsService } from "./services/techNewsService.js";
import { registerSlashCommands } from "./utils/deployCommands.js";

// Load environment variables
config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class TechUpBot {
  constructor() {
    this.client = new Client({
      intents: [GatewayIntentBits.Guilds],
    });

    this.commands = new Collection();
    this.techNewsService = new TechNewsService();
  }

  async initialize() {
    try {
      // Load commands
      await this.loadCommands();

      // Load events
      await this.loadEvents();

      // Register slash commands
      await registerSlashCommands();

      // Setup scheduled tasks
      this.setupScheduledTasks();

      // Login to Discord
      await this.client.login(process.env.DISCORD_TOKEN);

      console.log("🚀 TechUp Bot đã khởi động thành công!");
    } catch (error) {
      console.error("❌ Lỗi khởi động bot:", error);
      process.exit(1);
    }
  }

  async loadCommands() {
    const commandsPath = join(__dirname, "commands");
    const commandFiles = readdirSync(commandsPath).filter((file) =>
      file.endsWith(".js")
    );

    for (const file of commandFiles) {
      const filePath = pathToFileURL(join(commandsPath, file)).href;
      const { default: command } = await import(filePath);

      if ("data" in command && "execute" in command) {
        this.commands.set(command.data.name, command);
        console.log(`✅ Loaded command: ${command.data.name}`);
      } else {
        console.log(
          `⚠️ The command at ${filePath} is missing a required "data" or "execute" property.`
        );
      }
    }

    // Gắn commands và services vào client để events có thể truy cập
    this.client.commands = this.commands;
    this.client.techNewsService = this.techNewsService;
  }

  async loadEvents() {
    const eventsPath = join(__dirname, "events");
    const eventFiles = readdirSync(eventsPath).filter((file) =>
      file.endsWith(".js")
    );

    for (const file of eventFiles) {
      const filePath = pathToFileURL(join(eventsPath, file)).href;
      const { default: event } = await import(filePath);

      if (event.once) {
        this.client.once(event.name, (...args) => event.execute(...args));
      } else {
        this.client.on(event.name, (...args) => event.execute(...args));
      }
      console.log(`✅ Loaded event: ${event.name}`);
    }
  }

  setupScheduledTasks() {
    const interval = process.env.UPDATE_INTERVAL || 60;

    // Cập nhật tin tức công nghệ mỗi giờ
    cron.schedule(`*/${interval} * * * *`, async () => {
      console.log("🔄 Đang cập nhật tin tức công nghệ...");
      try {
        await this.techNewsService.fetchAndPostNews(this.client);
      } catch (error) {
        console.error("❌ Lỗi cập nhật tin tức:", error);
      }
    });

    // Gửi tips hàng ngày vào 9:00 AM
    cron.schedule("0 9 * * *", async () => {
      console.log("💡 Gửi tips lập trình hàng ngày...");
      try {
        await this.techNewsService.sendDailyTip(this.client);
      } catch (error) {
        console.error("❌ Lỗi gửi tips:", error);
      }
    });

    console.log("⏰ Đã thiết lập các tác vụ định kỳ");
  }
}

// Khởi động bot
const bot = new TechUpBot();
bot.initialize();

// Xử lý các lỗi không được bắt
process.on("unhandledRejection", (error) => {
  console.error("Unhandled promise rejection:", error);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  process.exit(1);
});

export { bot };
