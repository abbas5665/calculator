const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
  });
});

// Calculator endpoint
app.post('/api/calculate', (req, res) => {
  const { num1, num2, operation } = req.body;

  const a = Number(num1);
  const b = Number(num2);

  if (isNaN(a) || isNaN(b) || !operation) {
    return res.status(400).json({
      error: 'Invalid input',
    });
  }

  let result;

  switch (operation) {
    case 'add':
      result = a + b;
      break;

    case 'subtract':
      result = a - b;
      break;

    case 'multiply':
      result = a * b;
      break;

    case 'divide':
      if (b === 0) {
        return res.status(400).json({
          error: 'Division by zero',
        });
      }

      result = a / b;
      break;

    default:
      return res.status(400).json({
        error: `Unknown operation: ${operation}`,
      });
  }

  res.json({
    result,
    expression: `${a} ${operation} ${b} = ${result}`,
  });
});

// Serve React build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '..', 'build')));

  app.use((req, res) => {
    res.sendFile(path.join(__dirname, '..', 'build', 'index.html'));
  });
}

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
