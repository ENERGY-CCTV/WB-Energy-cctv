const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');

// ඔබගේ වෙබ් අඩවියේ අපි සාදන API එකේ URL එක
const API_URL = 'https://energycctv.com/bot-api/index.php'; 

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { args: ['--no-sandbox', '--disable-setuid-sandbox'] }
});

client.on('qr', (qr) => {
    console.log('ස්කෑන් කිරීමට QR කේතය පහතින් ඇත:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('✅ ENERGY CCTV WhatsApp Bot සාර්ථකව සම්බන්ධ විය!');
});

client.on('message', async msg => {
    const text = msg.body.toLowerCase();

    // Welcome Message
    if (text === 'hi' || text === 'hello' || text === 'හලෝ') {
        let welcomeMsg = `👋 ආයුබෝවන්! *ENERGY CCTV Security Camera Solution* වෙත සාදරයෙන් පිළිගනිමු.\n\n`;
        welcomeMsg += `ඔබට අවශ්‍ය සේවාව තෝරන්න:\n`;
        welcomeMsg += `🔎 *CCTV Search කරන්න* (උදා: search hikvision)\n`;
        welcomeMsg += `📞 *අපව සම්බන්ධ කරගන්න* (Type: contact)\n`;
        welcomeMsg += `🌐 *අපගේ වෙබ් අඩවිය:* https://energycctv.com\n`;
        msg.reply(welcomeMsg);
    }
    
    // Product Search
    else if (text.startsWith('search ')) {
        const query = text.replace('search ', '');
        msg.reply(`⏳ මඳක් රැඳී සිටින්න, මම "${query}" සඳහා අපගේ ගබඩාව පරීක්ෂා කරමින් සිටිමි...`);

        try {
            const response = await axios.get(`${API_URL}?action=search&q=${query}`);
            const products = response.data;

            if (products.length > 0) {
                for (let i = 0; i < products.length; i++) {
                    let p = products[i];
                    let caption = `🏷️ *${p.name}*\n💰 *මිල:* ${p.price}\n\n🛒 *මිලදී ගැනීමට:* ${p.url}`;
                    
                    if (p.image) {
                        const media = await MessageMedia.fromUrl(p.image);
                        await client.sendMessage(msg.from, media, { caption: caption });
                    } else {
                        await client.sendMessage(msg.from, caption);
                    }
                }
            } else {
                msg.reply(`🚫 කණගාටුයි, "${query}" සඳහා ගැළපෙන භාණ්ඩ අප සතුව නොමැත. කරුණාකර වෙනත් නමක් ලබා දෙන්න.`);
            }
        } catch (error) {
            console.error(error);
            msg.reply('⚠️ දත්ත ලබාගැනීමේදී දෝෂයක් මතු විය. කරුණාකර පසුව නැවත උත්සාහ කරන්න.');
        }
    }

    // Contact Info
    else if (text === 'contact') {
        msg.reply(`📞 *ENERGY CCTV Contact Info*\n\n📍 නො. 01, වේවැල්දූව පාර, දළුගම, කැලණිය.\n📱 ජංගම: +94 722 400 900\n☎️ සාමාන්‍ය: +94 112 917 770\n✉️ ඊමේල්: info@energycctv.com`);
    }
});

client.initialize();