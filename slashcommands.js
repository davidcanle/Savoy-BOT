require('dotenv').config();
const {SlashCommandBuilder} = require('@discordjs/builders');
const {Routes} = require('discord-api-types/v9');
const {REST} = require('@discordjs/rest');
const commands = [
    new SlashCommandBuilder().setName('ping').setDescription('Replies with pong!'),
    new SlashCommandBuilder().setName('play').setDescription('Busca la canción solicitada y la reproduce en el canal de voz en el que estés.').addStringOption(option => option.setName('song').setDescription('Nombre de la canción a buscar').setRequired(true)),
    new SlashCommandBuilder().setName('queue').setDescription('Muestra la cola de reproducción actual.'),
    new SlashCommandBuilder().setName('skip').setDescription('Salta la canción que se está reproduciendo actualmente.'),
    new SlashCommandBuilder().setName('clear').setDescription('Elimina todas las canciones de la cola de reproducción.'),
    new SlashCommandBuilder().setName('help').setDescription('Muestra la lista de comandos disponibles.'),
    new SlashCommandBuilder().setName('shuffle').setDescription('Mezcla las canciones que se encuentran en la cola de reproducción.'),
    new SlashCommandBuilder().setName('apod').setDescription('Muestra la fotoastronómica del día.'),
    new SlashCommandBuilder().setName('tresenraya').setDescription('Juega al tres en raya con el bot.').addMentionableOption(option => option.setName('opponent').setDescription('Menciona a un usuario para jugar contra él').setRequired(false)),
]
.map(command => command.toJSON());

const rest = new REST({version: '9'}).setToken(process.env.DISCORD_TOKEN);

async function createSlash(){
    try{
        await rest.put(
            Routes.applicationCommands(process.env.DISCORD_CLIENT_ID),
            {body: commands},
        );
        console.log('Successfully registered application commands.');
    }catch(error){
        console.error(error);
    }
}

createSlash();