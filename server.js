const app = require('./src/app');
const store = require('./src/store');

const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL;

async function start() {
  try {
    const { mode } = await store.connect(MONGO_URL);
    console.log(`Storage: ${mode}${MONGO_URL ? ' (' + MONGO_URL.replace(/\/\/.*@/, '//***@') + ')' : ''}`);
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1); // let Docker restart us until Mongo is ready
  }
  app.listen(PORT, () => console.log(`Little Joys Jar running on http://localhost:${PORT}`));
}
start();
