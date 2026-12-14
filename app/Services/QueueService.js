import amqplib from 'amqplib';
import { recordJobDispatched } from './MetricsService.js';

let channel = null;

const getChannel = async () => {
  if (channel) return channel;

  const connection = await amqplib.connect(process.env.RABBITMQ_URL);
  channel = await connection.createChannel();

  connection.on('error', () => { channel = null; });
  connection.on('close', () => { channel = null; });

  return channel;
};

const publishToQueue = async (queueName, payload) => {
  const ch = await getChannel();

  await ch.assertQueue(queueName, { durable: true });

  ch.sendToQueue(
    queueName,
    Buffer.from(JSON.stringify(payload)),
    { persistent: true }
  );

  recordJobDispatched(queueName);
};

export { publishToQueue };
