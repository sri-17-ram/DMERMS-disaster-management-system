const http = require('http');

const data = JSON.stringify({
  email: 'coord@dmerms.com',
  password: 'Coord@123'
});

const options = {
  hostname: 'localhost',
  port: 80,
  path: '/api/v1/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, res => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => console.log(body));
});
req.write(data);
req.end();
