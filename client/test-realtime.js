import { io } from 'socket.io-client';

const conversationId = '6adf69c0b20b4ed8efbb3ead';

async function login(email, password) {
  const response = await fetch(
    'http://localhost:3000/api/auth/login',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error('Login failed');
  }

  return data.token;
}

async function testRealtime() {
  const aliceToken = await login(
    'alice@example.com',
    'TestPassword123!'
  );

  const bobToken = await login(
    'bob@example.com',
    'TestPassword567!'
  );

  console.log('Both Users Logged In Successfully!');

  const aliceSocket = io('http://localhost:3000', {
    auth: { token: aliceToken }
  });

  const bobSocket = io('http://localhost:3000', {
    auth: { token: bobToken }
  });

  await Promise.all([
    new Promise((resolve, reject) => {
      aliceSocket.on('connect', resolve);
      aliceSocket.on('connect_error', reject);
    }),
    new Promise((resolve, reject) => {
      bobSocket.on('connect', resolve);
      bobSocket.on('connect_error', reject);
    })
  ]);

  console.log('Alice and Bob Connected Successfully!');

  function joinConversation(socket, user) {
    return new Promise((resolve, reject) => {
      socket.emit(
        'conversation:join',
        conversationId,
        (response) => {
          if (response.error) {
            reject(new Error(`${user} Failed To Join: ${response.error}`));
            return;
          }

          console.log(`${user} Joined Conversation Successfully!`);
          resolve();
        }
      );
    });
  }

  await Promise.all([
    joinConversation(aliceSocket, 'Alice'),
    joinConversation(bobSocket, 'Bob')
  ]);

  const receivedMessage = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Timed out waiting for realtime message'));
    }, 5000);

    bobSocket.once('message:new', (data) => {
      clearTimeout(timeout);
      console.log('Bob Received Realtime Message:', data.message.content);
      resolve(data.message);
    });
  });

  const testMessage = 'Hello Bob! This is a Realtime Socket.IO Test.';

  const messageResponse = await fetch(
    `http://localhost:3000/api/conversations/${conversationId}/messages`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aliceToken}`
      },
      body: JSON.stringify({
        content: testMessage
      })
    }
  );

  const messageData = await messageResponse.json();

  console.log('HTTP Message Status:', messageResponse.status);

  if (!messageResponse.ok) {
    throw new Error(messageData.error || 'Message Sending Failed');
  }

  await receivedMessage;
  aliceSocket.disconnect();
  bobSocket.disconnect();
}

testRealtime().catch((error) => {
  console.error('Realtime Test Failed:', error.message);
});
