const { test } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const requireAuth = require('../middleware/auth');

process.env.JWT_SECRET = 'test_only_secret_for_automated_tests';

function createResponse() {
  return {
    statusCode: 200,
    body: null,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(data) {
      this.body = data;
      return this;
    }
  };
}

test('Rejects Requests Without an Authorization Header', () => {
  const req = {
    get() {
      return undefined;
    }
  };

  const res = createResponse();
  let nextCalled = false;

  requireAuth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(res.statusCode, 401);
  assert.equal(res.body.error, 'Authorization Required');
  assert.equal(nextCalled, false);
});

test('Rejects Invalid JWT Tokens', () => {
  const req = {
    get() {
      return 'Bearer Invalid-Token';
    }
  };

  const res = createResponse();
  let nextCalled = false;

  requireAuth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(res.statusCode, 401);
  assert.equal(res.body.error, 'Invalid or Expired Token');
  assert.equal(nextCalled, false);
});

test('Accepts a Valid JWT and Sets the Authenticated User ID', () => {
  const userId = '6adee798669d6315ce84789b';

  const token = jwt.sign(
    {},
    process.env.JWT_SECRET,
    {
      subject: userId,
      expiresIn: '1h'
    }
  );

  const req = {
    get() {
      return `Bearer ${token}`;
    }
  };

  const res = createResponse();
  let nextCalled = false;

  requireAuth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.userId, userId);
});
