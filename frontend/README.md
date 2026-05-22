# NexusChat

A full-stack real-time chat application built with React, Node.js, Socket.IO, and MongoDB.

## Features

- Real-time messaging across rooms (general, tech, random, gaming)
- Typing indicators
- Online presence per room
- Message history (last 50 per room)
- Analytics dashboard at `/analytics`
- Sentiment analysis per room
- No password needed — just pick a username

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally

### Terminal 1 — MongoDB
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
