import "dotenv/config";
import amqplib from "amqplib";
import { loadJobs } from "./utils/job.js";

// Parse --queue=<name> from argv
const queueArg = process.argv.find((a) => a.startsWith("--queue="));
const queueName = queueArg ? queueArg.split("=")[1] : null;

if (!queueName) {
  console.error("Usage: node _worker.js --queue=<queue-name>");
  process.exit(1);
}

const start = async () => {
  const jobs = await loadJobs();
  const job = jobs[queueName];

  if (!job) {
    console.error(`No job registered for queue "${queueName}"`);
    process.exit(1);
  }

  const connection = await amqplib.connect(process.env.RABBITMQ_URL);
  const channel = await connection.createChannel();

  await channel.assertQueue(queueName, { durable: true });
  channel.prefetch(1);

  console.log(`[worker] Listening on queue "${queueName}"...`);

  channel.consume(queueName, async (msg) => {
    if (!msg) return;

    const payload = JSON.parse(msg.content.toString());

    await job.handle(payload);
    channel.ack(msg);
  });
};

start().catch((err) => {
  console.error("[worker] Fatal error:", err);
  process.exit(1);
});
