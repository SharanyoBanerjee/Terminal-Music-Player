const readline = require("readline");

const state = require("./state");
const { getSongs } = require("./library");

const {
  startPlayer,
  playSong,
  togglePause,
  stopSong,
  killPlayer,
} = require("./player");

const {
  showSongs,
  moveUp,
  moveDown,
} = require("./ui");

state.songs = getSongs();

if (state.songs.length === 0) {
  console.log("No supported audio files found in /songs.");
  process.exit(0);
}

startPlayer();

showSongs();

readline.emitKeypressEvents(process.stdin);

process.stdin.setRawMode(true);

process.stdin.on("keypress", async (str, key) => {
  if (!key) {
    return;
  }


  if (key.name === "q") {
    await stopSong();

    killPlayer();

    process.stdin.setRawMode(false);
    process.stdin.pause();

    process.exit(0);
  }


  if (key.name === "up") {
    moveUp();
    return;
  }

  if (key.name === "down") {
    moveDown();
    return;
  }
  
  if (key.name === "return") {
    const song = state.songs[state.selected];

    await playSong(song, state.selected);

    showSongs();

    return;
  }

  if (key.name === "space") {
    await togglePause();

    showSongs();

    return;
  }

  if (key.name === "n") {
    if (state.songs.length === 0) {
      return;
    }

    let nextIndex;

    if (state.currentIndex === -1) {
      nextIndex = 0;
    } else {
      nextIndex =
        (state.currentIndex + 1) %
        state.songs.length;
    }

    state.selected = nextIndex;

    await playSong(
      state.songs[nextIndex],
      nextIndex
    );

    showSongs();

    return;
  }

  if (key.name === "p") {
    if (state.songs.length === 0) {
      return;
    }

    let previousIndex;

    if (state.currentIndex <= 0) {
      previousIndex = state.songs.length - 1;
    } else {
      previousIndex = state.currentIndex - 1;
    }

    state.selected = previousIndex;

    await playSong(
      state.songs[previousIndex],
      previousIndex
    );

    showSongs();

    return;
  }

  if (key.name === "s") {
    await stopSong();

    showSongs();

    return;
  }
});