# 🤖 Savoy Bot

Savoy Bot es un bot para Discord desarrollado en Node.js. Está diseñado para mejorar la experiencia de los servidores de Discord con funciones personalizadas, comandos útiles y automatización básica.




## 📦 Instalación

1. Clona el repositorio:

```bash
git clone git@github.com:davidcanle/Savoy-BOT.git
cd Savoy-BOT
```
2. Instala node con nvm:
```bash
nvm install
```
3. Instala las dependencias del proyecto con npm:
 ```bash
npm install
```

4. Copia `.env.example` como `.env` y rellena tus claves:
```bash
cp .env.example .env
```

## 🚀 Empezando

Registra los comandos en Discord (solo la primera vez o cuando cambien):

```bash
npm run register
```

Y arranca el bot:

```bash
npm start
```

## 🎵 Comandos

| Comando | Qué hace |
| :-- | :-- |
| `/play` | Busca una canción y la reproduce en tu canal de voz |
| `/queue` | Muestra la cola de reproducción |
| `/skip` | Salta la canción actual |
| `/shuffle` | Mezcla la cola |
| `/clear` | Vacía la cola y para la música |
| `/tresenraya` | Juega al tres en raya |
| `/apod` | Foto astronómica del día (necesita `NASA_API_KEY`) |
| `/ping` | Comprueba que el bot responde |
| `/help` | Lista los comandos |
