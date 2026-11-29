import { io } from 'socket.io-client';

async function testSocket() {
  const loginResponse = await fetch(
    'http://localhost:3000/api/auth/login',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'dave@example.com',
        password: 'TestPassword999!'
      })
    }
  );

  const loginData = await loginResponse.json();

  if (!loginResponse.ok) {
    console.log('Login Failed:', loginData);
    return;
  }

  console.log('User Login Successful!');

  const socket = io('http://localhost:3000', {
    auth: {
      token: loginData.token
    }
  });

  socket.on('connect', () => {
    console.log('User Connected Successfully!');

    socket.emit(
      'conversation:join',
      '6ae440c0835f71b2501caa70',
      (response) => {
        console.log('Group Join Response:', response);
        socket.disconnect();
      }
    );
  });

  socket.on('connect_error', (error) => {
    console.log('Socket Connection Rejected:', error.message);
  });
}

testSocket();
