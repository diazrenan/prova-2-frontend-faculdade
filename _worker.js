const queue = process.argv.find((arg) => arg.startsWith('--queue='))?.split('=')[1] ?? 'unknown';

console.log(`[worker] Placeholder aguardando implementação... (queue: ${queue})`);

setInterval(() => {}, 60000);
