const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http, {
  cors: { origin: "*" }
});

app.use(express.static("public"));

let rooms = {}; // roomId → game state

io.on("connection", socket => {
  console.log("User connected:", socket.id);

  socket.on("joinRoom", ({ roomId, playerName }) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = {
        players: [],
        state: null
      };
    }

    rooms[roomId].players.push({
      id: socket.id,
      name: playerName,
      hand: []
    });

    io.to(roomId).emit("playersUpdate", rooms[roomId].players);
  });

  socket.on("startGame", ({ roomId, state }) => {
    rooms[roomId].state = state;
    io.to(roomId).emit("gameStarted", state);
  });

  socket.on("playCard", ({ roomId, state }) => {
    rooms[roomId].state = state;
    io.to(roomId).emit("stateUpdate", state);
  });

  socket.on("drawCard", ({ roomId, state }) => {
    rooms[roomId].state = state;
    io.to(roomId).emit("stateUpdate", state);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    for (const roomId in rooms) {
      rooms[roomId].players = rooms[roomId].players.filter(p => p.id !== socket.id);
      io.to(roomId).emit("playersUpdate", rooms[roomId].players);
    }
  });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => console.log("Server running on port", PORT));