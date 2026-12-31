require('dotenv').config();
const Discord = require('discord.js');
const { DisTube } = require('distube');
const client = new Discord.Client({
  intents: [
    Discord.GatewayIntentBits.Guilds,
    Discord.GatewayIntentBits.GuildMessages,
    Discord.GatewayIntentBits.MessageContent,
    Discord.GatewayIntentBits.GuildMembers,
    Discord.GatewayIntentBits.GuildVoiceStates,
  ]
});
const { SpotifyPlugin } = require('@distube/spotify');
const { SoundCloudPlugin } = require("@distube/soundcloud");
const TicTacToe = require('discord-tictactoe');

const distube = new DisTube(client, {
  emitNewSongOnly: false,
  leaveOnEmpty: true,
  leaveOnFinish: true,
  leaveOnStop: true,
  savePreviousSongs: true,
  emitAddSongWhenCreatingQueue: true,
  searchSongs: 0,
  nsfw: false,
  emptyCooldown: 205,
  ytdlOptions: {
    highWaterMark: 1024 * 1024 * 64,
    quality: "highestaudio",
    format: "audioonly",
    liveBuffer: 60000,
    dlChunkSize: 1024 * 1024 * 64,
  },
  plugins: [
    new SpotifyPlugin({
      parallel: true,
      emitEventsAfterFetching: true,
    }),
    new SoundCloudPlugin()
  ],
});


client.once('ready', () => {
  console.log(`Bot iniciado como ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isCommand()) return;
  const { commandName } = interaction;
  switch (commandName) {
    case 'ping':
      await interaction.reply('Pong!');
      break;
    case 'play': {
      const voiceChannel = interaction.member.voice.channel;
      if (!voiceChannel) {
        return await interaction.reply('Debes estar en un canal de voz para usar este comando.');
      }
      const song = interaction.options.getString('song').replace('/intl-es/', '/');
      await interaction.reply('Añadiendo canción o canciones a la cola de reproducción...');
      try {
        await distube.play(voiceChannel, song, {
          member: interaction.member,
          textChannel: interaction.channel,
          message: interaction.targetMessage
        });
      } catch (error) {
        console.error(error);
        await interaction.followUp('No se ha podido reproducir la canción.');
      }
      break;
    }
    case "apod":
      if (!process.env.NASA_API_KEY) {
        return await interaction.reply('El comando /apod no está configurado.');
      }
      var apod = require('nasa-apod');
      var client = new apod.Client({
        apiKey: process.env.NASA_API_KEY,
        conceptTags: true
      });
      client().then(async function (body) {
        await interaction.reply({
          embeds: [new Discord.EmbedBuilder()
            .setTitle(body.title)
            .setColor(0xff0000)
            .setDescription(body.explanation)
            .setImage(body.url)
            .setFooter({ text: body.date + '  ' + body.copyright })]
        });
      });
      break;
    case "queue":
      var queue = distube.getQueue(interaction);
      if (!queue) {
        return await interaction.reply('No hay nada reproduciéndose.');
      }
      var songs = queue.songs.slice(0, 30);
      await interaction.reply({
        embeds: [new Discord.EmbedBuilder()
          .setTitle('Cola de reproducción actual: ')
          .setColor(0xff0000)
          .setDescription('' + songs.map((song, id) =>
            `**${id + 1}**. [${song.name}](${song.url}) -     \`${song.formattedDuration}\``).join("\n"))
          .setFooter({ text: `Total de canciones en la cola: ${queue.songs.length}` })
        ]
      });
      break;
    case "skip":

      var queue = distube.getQueue(interaction);
      if (!queue) {
        return await interaction.reply('No hay nada reproduciéndose.');
      }
      var songSkiped = queue.songs.at(0);
      if (!queue.autoplay && queue.songs.length == 1) {
        await queue.stop();
        await interaction.reply('No hay más canciones en la cola. Reproducción detenida.');
      } else {
        await queue.skip();
        await interaction.reply({
          embeds: [new Discord.EmbedBuilder()
            .setTitle('Canción saltada:')
            .setColor(0xff0000)
            .setDescription(`**${songSkiped.name}**`)
          ]
        });
      }
      break;
    case "clear":
      var voiceChannel = interaction.member.voice.channel;
      if (!voiceChannel) {
        return await interaction.reply('Debes estar en un canal de voz para usar este comando.');
      }
      if (!distube.getQueue(interaction)) {
        return await interaction.reply('No hay nada reproduciéndose.');
      }
      await distube.stop(interaction);
      await interaction.reply('Cola de reproducción eliminada.');
      break;
    case "shuffle":
      var voiceChannel = interaction.member.voice.channel;
      if (!voiceChannel) {
        return await interaction.reply('Debes estar en un canal de voz para usar este comando.');
      }
      if (!distube.getQueue(interaction)) {
        return await interaction.reply('No hay nada reproduciéndose.');
      }
      await distube.shuffle(interaction);
      await interaction.reply('Cola de reproducción en modo aleatorio.' + '\n' + 'Usa el comando /queue para ver la cola de reproducción actual.');
      break;
    case "tresenraya":
      const game = new TicTacToe({ language: 'es' });
      game.handleInteraction(interaction);
      break;
    case "help":
      await interaction.reply({
        embeds: [new Discord.EmbedBuilder()
          .setColor(0xff0000)
          .setTitle('Comandos disponibles')
          .setDescription('A continuación, se muestran los comandos disponibles:')
          .addFields(
            { name: '/ping', value: 'Replies with pong!' },
            { name: '/play', value: 'Busca la canción solicitada y la reproduce en el canal de voz en el que estés.\n **Opciones:** \n song: Nombre de la canción a buscar (requerido)' },
            { name: '/queue', value: 'Muestra la cola de reproducción actual.' },
            { name: '/skip', value: 'Salta la canción que se está reproduciendo actualmente.' },
            { name: '/clear', value: 'Elimina todas las canciones de la cola de reproducción.' },
            { name: '/shuffle', value: 'Mezcla las canciones que se encuentran en la cola de reproducción.' },
            { name: '/apod', value: 'Muestra la fotoastronómica del día.' },
            { name: '/tresenraya', value: 'Juega al tres en raya con el bot o con un oponente.' }
          )]
      });
      break;
    default:
      await interaction.reply('Comando no reconocido.');
      break;
  }
});


// Evento para manejar las canciones que se reproducen
distube.on("playSong", (queue, song) => {
  var message = queue.textChannel.send({
    embeds: [new Discord.EmbedBuilder()
      .setTitle(`Reproduciendo \`${song.name}\` - \`${song.formattedDuration}\``)
      .setThumbnail(song.thumbnail)
      .setURL(song.url)
      .setColor("#FF0000")
      .setFooter({ text: `Añadida por ${song.user.tag}`, iconURL: song.user.displayAvatarURL({ dynamic: true }) })
    ]
  })

})
distube.on("addSong", (queue, song) => {
  queue.textChannel.send({
    embeds: [new Discord.EmbedBuilder()
      .setTitle(` ✅ Añadido \`${song.name}\` - \`${song.formattedDuration}\``)
      .setThumbnail(song.thumbnail)
      .setURL(song.url)
      .setColor("#FF0000")
      .setFooter({ text: `Añadida por ${song.user.tag}`, iconURL: song.user.displayAvatarURL({ dynamic: true }) })

    ]
  })
})

distube.on('error', (channel, error) => {
  console.error(error);
});

// Iniciar sesión en Discord
client.login(process.env.DISCORD_TOKEN);
