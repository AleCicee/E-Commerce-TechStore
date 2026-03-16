const target = process.env.HEALTH_URL || 'http://localhost:3000/api/health';

async function run() {
  try {
    const res = await fetch(target);
    if (!res.ok) {
      throw new Error(`Health check failed with status ${res.status}`);
    }
    const data = await res.json();
    console.log('Health check OK:', data);
    process.exit(0);
  } catch (error) {
    console.error('Health check error:', error.message);
    process.exit(1);
  }
}

run();
