import 'dotenv/config';
import http from 'http';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';
import matchesRouter from './routes/matches.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;

const app = express();

// Middleware
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.send('Hello, World!');
});

app.use('/matches', matchesRouter);

// Serve index.html
app.use(express.static(path.join(__dirname, '../')));

// HTTP + WebSocket server
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Broadcast to all connected clients
function broadcast(data) {
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

wss.on('connection', (ws) => {
  console.log(`Client connected. Total clients: ${wss.clients.size}`);

  ws.on('message', (message) => {
    console.log(`Received: ${message}`);
    broadcast(message.toString());
  });

  ws.on('close', () => {
    console.log(`Client disconnected. Total clients: ${wss.clients.size}`);
  });

  ws.on('error', (err) => {
    console.error('WebSocket error:', err.message);
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
