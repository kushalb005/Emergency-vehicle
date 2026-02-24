const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let normalUsers = {};
let emergencyVehicles = {};

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  // Register user role
  socket.on("register", (role) => {
    if (role === "normal") normalUsers[socket.id] = true;
    if (role === "emergency") emergencyVehicles[socket.id] = true;
  });

  // Location updates
  socket.on("locationUpdate", (data) => {
    if (emergencyVehicles[socket.id]) {
      io.emit("emergencyLocation", data);
    }
  });

  // SOS handling
  socket.on("sendSOS", (data) => {
    console.log("SOS received:", data);
    io.emit("receiveSOS", data);
  });

  // Disconnect cleanup
  socket.on("disconnect", () => {
    delete normalUsers[socket.id];
    delete emergencyVehicles[socket.id];
  });
});

// Replit port
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
