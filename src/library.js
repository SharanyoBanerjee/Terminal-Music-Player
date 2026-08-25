const fs = require("fs");
const path = require("path");

const songsFolder = path.join(__dirname, "../songs");

const supportedFormats = [
  ".mp3",
  ".wav",
  ".flac",
  ".m4a",
  ".ogg",
];

function getSongs() {
  if (!fs.existsSync(songsFolder)) {
    console.log("Songs folder not found.");
    process.exit(1);
  }

  const files = fs.readdirSync(songsFolder);

  const songs = files
    .filter((file) => {
      const extension = path.extname(file).toLowerCase();

      return supportedFormats.includes(extension);
    })
    .map((file, index) => {
      return {
        id: index + 1,
        name: path.basename(file, path.extname(file)),
        filename: file,
        path: path.join(songsFolder, file),
      };
    });

  return songs;
}

module.exports = {
  getSongs,
};