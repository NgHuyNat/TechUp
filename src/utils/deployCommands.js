import { REST, Routes } from "discord.js";
import { config } from "dotenv";
import { fileURLToPath, pathToFileURL } from "url";
import { dirname, join } from "path";
import { readdirSync } from "fs";

config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function registerSlashCommands() {
  const commands = [];
  const commandsPath = join(__dirname, "..", "commands");
  const commandFiles = readdirSync(commandsPath).filter((file) =>
    file.endsWith(".js")
  );

  // Load all commands
  for (const file of commandFiles) {
    const filePath = pathToFileURL(join(commandsPath, file)).href;
    const { default: command } = await import(filePath);

    if ("data" in command && "execute" in command) {
      commands.push(command.data.toJSON());
    } else {
      console.log(
        `⚠️ Command at ${filePath} is missing required "data" or "execute" property.`
      );
    }
  }

  // Create REST instance and register commands
  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

  try {
    console.log(`🔄 Đang đăng ký ${commands.length} slash commands...`);

    let data;

    if (process.env.GUILD_ID) {
      // Register commands for specific guild (faster during development)
      data = await rest.put(
        Routes.applicationGuildCommands(
          process.env.APPLICATION_ID,
          process.env.GUILD_ID
        ),
        { body: commands }
      );
      console.log(
        `✅ Đã đăng ký ${data.length} guild slash commands thành công!`
      );
    } else {
      // Register commands globally (takes up to 1 hour to update)
      data = await rest.put(
        Routes.applicationCommands(process.env.APPLICATION_ID),
        { body: commands }
      );
      console.log(
        `✅ Đã đăng ký ${data.length} global slash commands thành công!`
      );
    }
  } catch (error) {
    console.error("❌ Lỗi khi đăng ký slash commands:", error);
  }
}
