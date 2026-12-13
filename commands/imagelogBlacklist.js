const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
const { load, save } = require('../utils/imageLogBlacklist');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('imagelogblacklist')
        .setDescription('Blacklist or unblacklist a channel/category from image logging (Admin only)')
        .addStringOption(option =>
            option.setName('action')
                .setDescription('Blacklist or unblacklist')
                .addChoices(
                    { name: 'Blacklist', value: 'blacklist' },
                    { name: 'Unblacklist', value: 'unblacklist' },
                )
                .setRequired(true))
        .addStringOption(option =>
            option.setName('id')
                .setDescription('The ID of the channel or category')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const isAdmin = interaction.member.permissions.has(PermissionFlagsBits.Administrator);
        const isSpecificUser = interaction.user.id === '753491023208120321';
        if (!isAdmin && !isSpecificUser) {
            return interaction.editReply({ content: 'You do not have permission to use this command.' });
        }

        const action = interaction.options.getString('action');
        const id = interaction.options.getString('id').trim();

        if (!/^\d{17,20}$/.test(id)) {
            return interaction.editReply({ content: '❌ That doesn\'t look like a valid ID. Enable Developer Mode and use "Copy ID" on the channel or category.' });
        }

        const data = load();

        if (action === 'blacklist') {
            if (data.categories.includes(id) || data.channels.includes(id)) {
                return interaction.editReply({ content: `⚠️ \`${id}\` is already blacklisted.` });
            }

            const target = await interaction.guild.channels.fetch(id).catch(() => null);
            if (!target) {
                return interaction.editReply({ content: `❌ No channel or category with ID \`${id}\` was found in this server.` });
            }

            const isCategory = target.type === ChannelType.GuildCategory;
            data[isCategory ? 'categories' : 'channels'].push(id);
            save(data);

            return interaction.editReply({
                content: `✅ Blacklisted ${isCategory ? `category **${target.name}**` : `channel ${target}`} (\`${id}\`) from image logging.`,
            });
        }

        // Unblacklist: works off the stored lists, so it still works if the channel was deleted
        const catIndex = data.categories.indexOf(id);
        const chanIndex = data.channels.indexOf(id);

        if (catIndex === -1 && chanIndex === -1) {
            return interaction.editReply({ content: `⚠️ \`${id}\` is not currently blacklisted.` });
        }

        const wasCategory = catIndex !== -1;
        if (wasCategory) data.categories.splice(catIndex, 1);
        else data.channels.splice(chanIndex, 1);
        save(data);

        const existing = interaction.guild.channels.cache.get(id);
        const name = existing ? (wasCategory ? `**${existing.name}**` : `${existing}`) : `\`${id}\``;

        return interaction.editReply({
            content: `✅ Unblacklisted ${wasCategory ? 'category' : 'channel'} ${name}. Images there will be logged again.`,
        });
    },
};
