const { spawn } = require("child_process");
const net = require("net");
const fs = require("fs");

const state = require("./state");

const socketPath = "/tmp/terminal-music-player.sock";

let mpv = null;
let socket = null;

function startPlayer() {
  if (mpv) {
    return;
  }

  if (fs.existsSync(socketPath)) {
    fs.unlinkSync(socketPath);
  }

  mpv = spawn("mpv", [
    "--idle=yes",
    "--no-video",
    "--no-terminal",
    `--input-ipc-server=${socketPath}`,
  ]);

  mpv.on("error", (error) => {
    console.log("\nCould not start MPV.");
    console.log("Make sure MPV is installed and available in PATH.");
    console.log(error.message);

    process.exit(1);
  });

  mpv.on("exit", () => {
    mpv = null;
    socket = null;
  });
}

function connectToPlayer() {
  return new Promise((resolve, reject) => {
    if (socket && !socket.destroyed) {
      resolve();
      return;
    }

    socket = net.createConnection(socketPath);

    socket.on("connect", () => {
      resolve();
    });

    socket.on("error", (error) => {
      reject(error);
    });
  });
}

async function sendCommand(command) {
  await connectToPlayer();

  socket.write(
    JSON.stringify({
      command,
    }) + "\n"
  );
}

async function playSong(song, index) {
  try {
    await sendCommand([
      "loadfile",
      song.path,
      "replace",
    ]);

    state.currentSong = song;
    state.currentIndex = index;
    state.isPlaying = true;
    state.isPaused = false;
  } catch (error) {
    console.log("\nCould not play song.");
    console.log(error.message);
  }
}

async function pauseSong() {
  if (!state.currentSong) {
    return;
  }

  await sendCommand([
    "set_property",
    "pause",
    true,
  ]);

  state.isPlaying = false;
  state.isPaused = true;
}

async function resumeSong() {
  if (!state.currentSong) {
    return;
  }

  await sendCommand([
    "set_property",
    "pause",
    false,
  ]);

  state.isPlaying = true;
  state.isPaused = false;
}

async function stopSong() {
  if (!state.currentSong) {
    return;
  }

  await sendCommand([
    "stop",
  ]);

  state.currentSong = null;
  state.currentIndex = -1;
  state.isPlaying = false;
  state.isPaused = false;
}

async function togglePause() {
  if (!state.currentSong) {
    return;
  }

  if (state.isPaused) {
    await resumeSong();
  } else {
    await pauseSong();
  }
}

function killPlayer() {
  if (socket && !socket.destroyed) {
    socket.end();
  }

  if (mpv) {
    mpv.kill();
    mpv = null;
  }

  if (fs.existsSync(socketPath)) {
    fs.unlinkSync(socketPath);
  }
}

module.exports = {
  startPlayer,
  playSong,
  pauseSong,
  resumeSong,
  stopSong,
  togglePause,
  killPlayer,
};