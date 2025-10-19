import { 
  Client, GatewayIntentBits, Partials, Events, 
  ActionRowBuilder, StringSelectMenuBuilder, EmbedBuilder, PermissionsBitField 
} from 'discord.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

const envPath = path.resolve('./.env');
if (!fs.existsSync(envPath)) {
  console.error('❌ Error: .env file not found!');
  process.exit(1);
}
dotenv.config({ path: './.env' });

if (!process.env.TOKEN) {
  console.error('❌ Error: TOKEN not found in .env file!');
  process.exit(1);
}

console.log("✅ .env loaded successfully");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
  ],
  partials: [Partials.GuildMember],
});

client.once(Events.ClientReady, () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.login(process.env.TOKEN);


// 🧩 When a member joins the server
client.on(Events.GuildMemberAdd, async (member) => {
  console.log(`👋 ${member.user.tag} joined the server.`);

  // Create a private channel visible only to the member and bot
  const guild = member.guild;
  const channelName = `welcome-${member.user.username.toLowerCase()}`;

  const channel = await guild.channels.create({
    name: channelName,
    type: 0, // text channel
    permissionOverwrites: [
      {
        id: guild.id, // everyone
        deny: [PermissionsBitField.Flags.ViewChannel],
      },
      {
        id: member.user.id, // new member
        allow: [
          PermissionsBitField.Flags.ViewChannel,
          PermissionsBitField.Flags.SendMessages,
          PermissionsBitField.Flags.ReadMessageHistory,
        ],
      },
      {
        id: client.user.id, // bot
        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
      },
    ],
  });

  // Welcome message
  const embed = new EmbedBuilder()
    .setColor('#00ff88')
    .setTitle(`🎉 Welcome to ${guild.name}! 🎉`)
    .setDescription(`
🌟 **Hey ${member}!** Welcome to our amazing community! 🌟

🚀 We're thrilled to have you join us!
✨ Get ready for an incredible journey filled with:
• 💡 Innovation and creativity
• 🤝 Collaboration and teamwork  
• 🎯 Growth and learning opportunities
• 🎊 Fun and exciting experiences

🎯 **Next Step:** Please select your team from the menu below to get started! 👇
    `)
    .setThumbnail(member.user.displayAvatarURL())
    .setFooter({ text: '🎊 Welcome to the team! Let\'s build something amazing together! 🎊' })
    .setTimestamp();

  // Dropdown menu
  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('team_role_select')
    .setPlaceholder('🏢 Choose your team...')
    .addOptions([
      { label: '📱 Mobile Team', value: '1429419593268596766', description: 'iOS & Android development' },
      { label: '🌐 Full Stack Team', value: '1429422377556770847', description: 'Frontend & Backend development' },
      { label: '📊 Data Science Team', value: '1429423004298772511', description: 'AI, ML & Analytics' },
      { label: '🧪 QA Team', value: '1429425061659676756', description: 'Quality Assurance & Testing' },
      { label: '🎨 Product Design Team', value: '1429425478149603418', description: 'UI/UX & Product Design' },
      { label: '👥 HR Team', value: '1429425659653918814', description: 'Human Resources' },
      { label: '📋 BA Team', value: '1429425837899382985', description: 'Business Analysis' },
      { label: '📈 PMO Team', value: '1429425942920560681', description: 'Project Management' },
      { label: '🤝 BD Team', value: '1429426131601326190', description: 'Business Development' },
      { label: '💰 Finance Team', value: '1429426260169195540', description: 'Financial Management' },
    ]);

  const row = new ActionRowBuilder().addComponents(selectMenu);

  await channel.send({ content: `Welcome ${member}!`, embeds: [embed], components: [row] });
  console.log(`✅ Private welcome channel created: ${channel.name}`);
});


// 🧠 Handle team selection
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isStringSelectMenu()) return;
  if (interaction.customId !== 'team_role_select') return;

  const roleId = interaction.values[0];
  const role = interaction.guild.roles.cache.get(roleId);
  const member = await interaction.guild.members.fetch(interaction.user.id);

  if (!role) {
    return interaction.reply({ content: '❌ Role not found!', ephemeral: true });
  }

  try {
    await member.roles.add(role);
    await interaction.reply({ content: `✅ You have been assigned to the **${role.name}**!`, ephemeral: true });

    // Optionally delete the private channel after assigning the role
    // setTimeout(() => interaction.channel.delete().catch(console.error), 5000);
  } catch (err) {
    console.error('❌ Failed to assign role:', err);
    await interaction.reply({ content: '⚠️ I could not assign the role due to a permissions issue.', ephemeral: true });
  }
});
