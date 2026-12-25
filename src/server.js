const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;

createApp().listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}/api/employees`);
});
