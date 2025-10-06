import { Events } from "discord.js";

export default {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    console.log(`✅ Bot đã sẵn sàng! Đăng nhập dưới tên ${client.user.tag}`);

    // Set bot status
    client.user.setPresence({
      activities: [
        {
          name: "tin tức công nghệ | /help",
          type: 3, // WATCHING
        },
      ],
      status: "online",
    });

    console.log(
      `📊 Bot đang hoạt động trên ${client.guilds.cache.size} servers`
    );
    console.log(
      `👥 Phục vụ ${client.guilds.cache.reduce(
        (acc, guild) => acc + guild.memberCount,
        0
      )} người dùng`
    );
  },
};
