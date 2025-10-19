const InteractivePOS = require('./src/InteractivePOS');

async function main() {
  const pos = new InteractivePOS();
  await pos.start();
}

main().catch(error => {
  console.error('Fatal error:', error.message);
  process.exit(1);
});
