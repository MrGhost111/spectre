// utils/imageLogBlacklist.js
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../data/imageLogBlacklist.json');

// Seeded from the values that were hardcoded in mcreate.js
const DEFAULTS = {
    categories: [
        '799997847931977749',
        '833240903611056198',
        '721337782546726932',
        '842471433238347786',
        '1064095644811284490',
        '720398363186692216',
    ],
    channels: ['721347947463180319'], // face reveal channel
};

function save(data) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function load() {
    try {
        if (!fs.existsSync(filePath)) {
            save(DEFAULTS);
            return structuredClone(DEFAULTS);
        }
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        return {
            categories: Array.isArray(data.categories) ? data.categories : [],
            channels: Array.isArray(data.channels) ? data.channels : [],
        };
    } catch (err) {
        console.error('[imageLogBlacklist] Failed to load, using defaults:', err);
        return structuredClone(DEFAULTS);
    }
}

/** True if the channel (or its category / parent channel for threads) is blacklisted. */
function isImageLogBlacklisted(channel) {
    const { categories, channels } = load();

    if (channels.includes(channel.id)) return true;
    if (channel.parentId && channels.includes(channel.parentId)) return true; // thread in blacklisted channel
    if (channel.parentId && categories.includes(channel.parentId)) return true;
    if (channel.parent?.parentId && categories.includes(channel.parent.parentId)) return true; // thread -> channel -> category
    return false;
}

module.exports = { load, save, isImageLogBlacklisted };
