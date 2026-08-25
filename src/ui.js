const state = require("./state");

function clearScreen() {
  process.stdout.write("\x1b[2J");
  process.stdout.write("\x1b[H");
}

function showSongs() {
  clearScreen();

  console.log("╭──────────────────────────────────────────╮");
  console.log("│          TERMINAL MUSIC PLAYER           │");
  console.log("╰──────────────────────────────────────────╯");
  console.log();

  if (state.songs.length === 0) {
    console.log("No songs found.");
    return;
  }

  for (let i = 0; i < state.songs.length; i++) {
    const song = state.songs[i];

    if (i === state.selected) {
      console.log(`  > ${i + 1}. ${song.name}`);
    } else {
      console.log(`    ${i + 1}. ${song.name}`);
    }
  }

  console.log();
  console.log("────────────────────────────────────────────");

  if (state.currentSong) {
    console.log(`Now Playing : ${state.currentSong.name}`);

    if (state.isPaused) {
      console.log("Status      : Paused");
    } else if (state.isPlaying) {
      console.log("Status      : Playing");
    }
  } else {
    console.log("Now Playing : Nothing");
    console.log("Status      : Stopped");
  }

  console.log();
  console.log("↑ ↓  Navigate");
  console.log("Enter  Play selected");
  console.log("Space  Play / Pause");
  console.log("N      Next");
  console.log("P      Previous");
  console.log("S      Stop");
  console.log("Q      Quit");
}

function moveUp() {
  if (state.selected === 0) {
    return;
  }

  state.selected--;

  showSongs();
}

function moveDown() {
  if (state.selected === state.songs.length - 1) {
    return;
  }

  state.selected++;

  showSongs();
}

module.exports = {
  showSongs,
  moveUp,
  moveDown,
};