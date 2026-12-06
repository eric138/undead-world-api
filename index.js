const express = require('express');
const app = express();
const http = require('http');
const server = http.createServer(app);
const { Server } = require('socket.io');
const port = 3000;
const cors = require('cors');

app.use(cors());

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

require('./socket/socketHandler')(io);

app.get('/', (req, res) => {
  res.send('Welcome to Undead World API');
});

// Mount the other routes
app.use('/users', require('./routes/users'));

server.listen(port, () => {
  console.log(`Listening at http://localhost:${port}`);
});
