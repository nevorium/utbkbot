const { EmbedBuilder } = require('discord.js');
const { MODULE_COLORS, MODULE_EMOJI, SYLLABUS } = require('../config/constants');

function buildQuizEmbed(question, pageNum = 1, totalPages = 1, passageText = '') {
    const color = MODULE_COLORS[question.module] || '#808080';
    const emoji = MODULE_EMOJI[question.module] || '❓';
    const moduleName = SYLLABUS[question.module]?.name || question.module;
    
    const embed = new EmbedBuilder()
        .setColor(color)
        .setAuthor({ name: `UTBK 2026 - ${moduleName} ${emoji}` })
        .setTitle(`Topik: ${question.sub_topic}`)
        .addFields(
            { name: 'Kesulitan', value: '⭐'.repeat(question.difficulty), inline: true },
            { name: 'Level Kognitif', value: question.cognitive_level || '-', inline: true }
        );

    // If there's a long passage, put it in description with page indicator
    if (passageText) {
        let desc = `${passageText}\n\n`;
        if (totalPages > 1) {
             desc += `*📖 Halaman ${pageNum} dari ${totalPages}*`;
        }
        embed.setDescription(desc);
    }
    
    // Only show question text on the last page of passage, or if 1 page total
    if (pageNum === totalPages) {
        let qText = `**Pertanyaan:**\n${question.content.question_text}\n\n`;
        
        // Append options
        const opts = question.content.options;
        if(opts) {
             Object.keys(opts).sort().forEach(key => {
                 qText += `**${key}.** ${opts[key]}\n`;
             });
        }
        embed.addFields({ name: 'Soal', value: qText });
    }

    embed.setFooter({ text: 'Sistem Ujian Diagnostik UTBK' });
    
    // Jika ada lampiran gambar PK/dll
    if (question.content.image_url) {
         embed.setImage(question.content.image_url);
    }

    return embed;
}

function buildResultEmbed(question, stats) {
    const color = MODULE_COLORS[question.module] || '#808080';
    
    const embed = new EmbedBuilder()
        .setColor(color)
        .setTitle('Penjelasan Soal')
        .setDescription(`**Jawaban Benar: ${question.content.correct_answer}**\n\n${question.content.rationalization}`)
        .addFields({name: 'Statistik Sesi', value: `Waktu rata-rata: ${stats.avgLatency}ms\nAkurasi: ${stats.accuracy}%`});
        
    if (question.source_url) {
        embed.addFields({ name: 'Sumber Data', value: `[Buka Artikel/Referensi](${question.source_url})`});
    }

    return embed;
}

function buildProfileEmbed(user) {
    const embed = new EmbedBuilder()
        .setColor('#10B981')
        .setTitle(`Profil Belajar: ${user.username}`)
        .addFields(
            { name: 'Total Poin', value: `${user.total_score.toFixed(2)} XP`, inline: true },
            { name: 'Akurasi Kognitif', value: `${user.accuracy_rate}%`, inline: true },
            { name: 'Soal Dijawab', value: `${user.total_answered}`, inline: true }
        );
    return embed;
}

module.exports = {
    buildQuizEmbed,
    buildResultEmbed,
    buildProfileEmbed
};
