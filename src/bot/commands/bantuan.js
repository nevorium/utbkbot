const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('bantuan')
    .setDescription('Panduan penggunaan dan penjelasan sistem UTBK Bot'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor('#38BDF8')
      .setTitle('ℹ️ Panduan Simulasi UTBK-SNBT 2026')
      .setDescription('Selamat datang di ekosistem simulasi UTBK. Bot ini mengimplementasikan sistem *time-decay scoring*, artinya **semakin cepat Anda menjawab dengan benar, semakin besar poin yang Anda dapatkan**.')
      .addFields(
          { 
              name: '🚀 Perintah Utama', 
              value: '`/kuis [modul] [subtopik] [kesulitan]`\nMemulai sesi kuis. Tersedia 7 modul UTBK:\n- **TPS**: PU, PPU, PBM, PK\n- **Literasi**: LBI, LBE, PM'
          },
          {
              name: '🏆 Papan Peringkat',
              value: '`/leaderboard [grup]`\nMelihat klasemen XP global atau per kelompok materi.'
          },
          {
              name: '📊 Analisis Profil',
              value: '`/profil`\nMemantau persentase akurasi pengerjaan Anda.'
          },
          {
              name: '📋 Silabus Data',
              value: '`/topik`\nMengecek ketersediaan jumlah bank soal per topik bahas.'
          },
           {
              name: '⚖️ Aturan XP (Sistem Peluruhan Waktu)',
              value: 'Skor Mutlak (Dasar) = **+10 XP**.\nBonus Kecepatan = **up to +15 XP**.\nSetiap detik yang berlalu akan meluruhkan nilai bonus secara eksponensial berdasarkan tingkat kesulitan soal.'
          }
      )
      .setFooter({ text: 'Teknologi didukung oleh Node.js, Supabase, dan Redis.'});

    await interaction.reply({ embeds: [embed] });
  },
};
