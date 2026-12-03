const Matchup = require('./models/Matchup');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const envFile = process.env.NODE_ENV === 'test'
  ? '../.env.test'
  : '../.env';

require('dotenv').config({
  path: path.resolve(__dirname, envFile)
});

const User = require('./models/User');
const Conversation = require('./models/Conversation');
const Message = require('./models/Message');
const requireAuth = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

io.use((socket, next) => {
  const token = socket.handshake.auth.token;

  if (typeof token !== 'string' || token.length === 0) {
    return next(new Error('Authentication Required'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (typeof payload.sub !== 'string') {
      return next(new Error('Invalid or Expired Token'));
    }

    socket.userId = payload.sub;
    next();
  } catch {
    next(new Error('Invalid or Expired Token'));
  }
});

// Connection via Socket.IO
io.on('connection', (socket) => {
  console.log(`User ${socket.userId} connected via Socket.IO`);

  // Joing Matchup Conversation
  socket.on('matchup:join', async (matchupId, callback) => {
    try {
      // Validating Matchup ID
      if (!mongoose.isValidObjectId(matchupId)) {
        return callback?.({
          error: 'Invalid Matchup ID'
        });
      }

      // Find Specific Requested Matchup
      const matchup = await Matchup.findById(matchupId);

      // Invalid Matchup Entered
      if (!matchup) {
        return callback?.({
          error: 'Matchup Not Found'
        });
      }

      // Exiting Previous Matchup Room
      if (socket.data.activeMatchupRoom) {
        await socket.leave(socket.data.activeMatchupRoom);
      }

      // Creating New Room for a Matchup
      const room = `matchup:${matchup._id}`;

      // Joining New Matchup Room
      await socket.join(room);

      // Saving Matchup Room Data to Socket.IO
      socket.data.activeMatchupRoom = room;

      console.log(
        `User ${socket.userId} Joined ${room}`
      );

      return callback?.({
        success: true,
        matchupId: matchup._id.toString()
      });

    // Failure to Join a Matchup Room
    } catch (error) {
      console.error('Matchup Join Failed:', error.message);

      return callback?.({
        error: 'Unable to Join Matchup'
      });
    }
  });

  // Disconnecting a User from Socket.IO
  socket.on('disconnect', () => {
    console.log(
      `User ${socket.userId} Disconnected from Socket.IO`
    );
  });
});

app.use(cors());
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? 'Ok' : 'Unavailable',
    message: 'Messenger API is Running',
    database: databaseConnected ? 'Connected' : 'Disconnected'
  });
});

function publicUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    createdAt: user.createdAt
  };
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body || {};

  if (
    typeof username !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    return res.status(400).json({
      error: 'Username, Email, and Password are all required'
    });
  }

  const normalizedUsername = username.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedUsername.length < 2 ||
  normalizedUsername.length > 30) {
    return res.status(400).json({
      error: 'Username must be between 2 and 30 Characters Long'
    });
  }

  if (
    normalizedEmail.length > 254 ||
    !validEmail(normalizedEmail)
  ) {
    return res.status(400).json({
      error: 'A Valid Email Address is Required'
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash
    });

    return res.status(201).json({
      user: publicUser(user)
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: 'An Account with that Email Already Exists'
      });
    }

    if (error.name === 'ValidationError') {
      console.error('Registration Validation Error:', error.message);

      return res.status(400).json({
        error: 'Invalid Account Information'
      });
    }

    console.error('Registration Failed:', error.message);

    return res.status(500).json({
      error: 'Unable to Register Account'
    });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !validEmail(email.trim()) ||
    password.length === 0
  ) {
    return res.status(400).json({
      error: 'A Valid Email and Password are Required'
    });
  }

  try {
    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select('+passwordHash');

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({
        error: 'Invalid Email or Password'
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is Not Configured');

      return res.status(500).json({
        error: 'Server Configuration Error'
      });
    }

    const token = jwt.sign(
      {},
      process.env.JWT_SECRET,
      {
        subject: user._id.toString(),
        expiresIn: '1h'
      }
    );

    return res.status(200).json({
      token,
      user: publicUser(user)
    });
  } catch (error) {
    console.error('Login Failed:', error.message);

    return res.status(500).json({
      error: 'Unable to Log In'
    });
  }
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(401).json({
        error: 'Account No Longer Exists'
      });
    }

    return res.status(200).json({
      user: publicUser(user)
    });
  } catch (error) {
    console.error('Current-user Lookup Failed:', error.message);

    return res.status(500).json({
      error: 'Unable to Retrieve Account'
    });
  }
});

app.post('/api/conversations/direct', requireAuth, async (req, res) => {
  const { participantId } = req.body || {};

  if (
    typeof participantId !== 'string' ||
    !mongoose.isValidObjectId(participantId)
  ) {
    return res.status(400).json({
      error: 'A Valid User ID is Required'
    });
  }

  if (participantId === req.userId) {
    return res.status(400).json({
      error: 'You Cannot Start a Conversation with Yourself'
    });
  }

  try {
    const otherUser = await User.findById(participantId);

    if (!otherUser) {
      return res.status(404).json({
        error: 'User Not Found'
      });
    }

    const participants = [req.userId, participantId].sort();
    const directKey = participants.join(':');

    let conversation = await Conversation.findOne({ directKey });

    if (!conversation) {
      try {
        conversation = await Conversation.create({
          type: 'direct',
          participants,
          createdBy: req.userId,
          directKey
        });
      } catch (error) {
        // Possible that Another Request may have Created the Same Conversation Already
        if (error.code !== 11000) {
          throw error;
        }

        conversation = await Conversation.findOne({ directKey });

        if (!conversation) {
          throw error;
        }
      }
    }

    return res.status(200).json({
      conversation
    });
  } catch (error) {
    console.error('Direct Conversation Creation Failed:', error.message);

    return res.status(500).json({
      error: 'Unable to Create Direct Conversation'
    });
  }
});

app.post('/api/conversations/group', requireAuth, async (req, res) => {
  const { name, participantIds } = req.body || {};

  if (
    typeof name !== 'string' ||
    name.trim().length === 0 ||
    name.trim().length > 80
  ) {
    return res.status(400).json({
      error: 'Group Name Must Be Between 1 and 80 Characters'
    });
  }

  if (
    !Array.isArray(participantIds) ||
    participantIds.length < 2 ||
    participantIds.some(id =>
      typeof id !== 'string' || !mongoose.isValidObjectId(id)
    )
  ) {
    return res.status(400).json({
      error: 'At Least Two Valid Participant IDs Are Required'
    });
  }

  const participants = [req.userId, ...participantIds];

  if (new Set(participants).size !== participants.length) {
    return res.status(400).json({
      error: 'Duplicate Participants Are Not Allowed'
    });
  }

  try {
    const existingUsers = await User.find({
      _id: { $in: participantIds }
    }).select('_id');

    if (existingUsers.length !== participantIds.length) {
      return res.status(404).json({
        error: 'One or More Participants Were Not Found'
      });
    }

    const conversation = await Conversation.create({
      type: 'group',
      name: name.trim(),
      participants,
      createdBy: req.userId
    });

    return res.status(201).json({
      conversation
    });
  } catch (error) {
    console.error('Group Conversation Creation Failed:', error.message);

    return res.status(500).json({
      error: 'Unable to Create Group Conversation'
    });
  }
});

app.get('/api/conversations', requireAuth, async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.userId
    })
      .populate('participants', 'username')
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      conversations
    });
  } catch (error) {
    console.error('Conversation List Retrieval Failed:', error.message);

    return res.status(500).json({
      error: 'Unable to Retrieve Conversations'
    });
  }
});

app.get('/api/conversations/:id/messages', requireAuth, async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      error: 'Invalid Conversation ID'
    });
  }

  try {
    const conversation = await Conversation.findOne({
      _id: id,
      participants: req.userId
    });

    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation Not Found'
      });
    }

    const messages = await Message.find({
      conversation: conversation._id
    })
      .sort({ createdAt: 1, _id: 1 })
      .populate('sender', 'username');

    return res.status(200).json({
      messages
    });
  } catch (error) {
    console.error('Message History Retrieval Failed:', error.message);

    return res.status(500).json({
      error: 'Unable to Retrieve Message History'
    });
  }
});

app.post('/api/conversations/:id/messages', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { content } = req.body || {};

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      error: 'Invalid Conversation ID'
    });
  }

  if (
    typeof content !== 'string' ||
    content.trim().length === 0 ||
    content.trim().length > 2000
  ) {
    return res.status(400).json({
      error: 'Message Content Must Be Between 1 and 2000 Characters'
    });
  }

  try {
    const conversation = await Conversation.findOne({
      _id: id,
      participants: req.userId
    });

    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation Not Found'
      });
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.userId,
      content: content.trim()
    });

    await Conversation.updateOne(
      { _id: conversation._id },
      { $set: { updatedAt: new Date() } }
    );

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'username');

    io.to(`conversation:${id}`).emit('message:new', {
      message: populatedMessage
    });

    return res.status(201).json({
      message: populatedMessage
    });
  } catch (error) {
    console.error('Message Creation Failed:', error.message);

    return res.status(500).json({
      error: 'Unable to Send Message'
    });
  }
});

async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is Not Configured');
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is Not Configured');
  }

  await mongoose.connect(process.env.MONGODB_URI);

  console.log('Connected to MongoDB');

  httpServer.listen(PORT, () => {
    console.log(`Messenger API listening on port ${PORT}`);
  });
}

if (require.main === module) {

  startServer().catch((error) => {
    console.error('Failed to Start Messenger API:', error.message);
    process.exit(1);
  });
}

module.exports = {
  app,
  httpServer,
  io,
  startServer
};
