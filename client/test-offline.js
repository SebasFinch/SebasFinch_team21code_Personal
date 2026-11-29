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

async function testOfflineRecovery() {
  const aliceToken = await login(
    'alice@example.com',
    'TestPassword123!'
  );

  const bobToken = await login(
    'bob@example.com',
    'TestPassword567!'
  );

  console.log('Alice and Bob Logged In Successfully!');

  // Alice connects to Socket.IO.
  const aliceSocket = io('http://localhost:3000', {
    auth: { token: aliceToken }
  });

  await new Promise((resolve, reject) => {
    aliceSocket.on('connect', resolve);
    aliceSocket.on('connect_error', reject);
  });

  console.log('Alice Connected Successfully!');

  // Alice joins their direct conversation.
  await new Promise((resolve, reject) => {
    aliceSocket.emit(
      'conversation:join',
      conversationId,
      (response) => {
        if (response.error) {
          reject(new Error(response.error));
          return;
        }

        resolve();
      }
    );
  });

  console.log('Alice Joined Conversation Successfully!');

  // Bob intentionally remains disconnected.

  console.log('Bob Is Offline!');

  // Alice sends Bob a message.
  const testMessage =
    'Offline Recovery Test ' + new Date().toISOString();

  const sendResponse = await fetch(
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

  const sendData = await sendResponse.json();

  console.log('Message Send Status:', sendResponse.status);

  if (!sendResponse.ok) {
    throw new Error(sendData.error || 'Message sending failed');
  }

  // Bob retrieves his conversation history while offline.
  const historyResponse = await fetch(
    `http://localhost:3000/api/conversations/${conversationId}/messages`,
    {
      headers: {
        Authorization: `Bearer ${bobToken}`
      }
    }
  );

  const historyData = await historyResponse.json();

  if (!historyResponse.ok) {
    throw new Error('Message history retrieval failed');
  }

  const recoveredMessage = historyData.messages.find(
    (message) => message.content === testMessage
  );

  if (recoveredMessage) {
    console.log('Bob Recovered His Missed Message!');
    console.log('Recovered Message:', recoveredMessage.content);
  } else {
    throw new Error('Bob Could Not Recover The Offline Message');
  }

  aliceSocket.disconnect();
}

testOfflineRecovery().catch((error) => {
  console.error('Offline Recovery Test Failed:', error.message);
});
