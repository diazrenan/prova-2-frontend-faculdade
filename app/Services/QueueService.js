import "dotenv/config";
import amqplib from "amqplib";

let connection = null;
let channel = null;

const connect = async () => {
  if (channel) return channel;

  connection = await amqplib.connect(process.env.RABBITMQ_URL);
  channel = await connection.createChannel();
  return channel;
};

/**
 * Publishes a JSON payload to a named queue (direct).
 * @param {string} queueName
 * @param {unknown} payload
 */
const publishToQueue = async (queueName, payload) => {
  const ch = await connect();
  await ch.assertQueue(queueName, { durable: true });
  ch.sendToQueue(queueName, Buffer.from(JSON.stringify(payload)), {
    persistent: true,
  });
};

/**
 * Publishes a JSON payload to a fanout exchange.
 * @param {string} exchangeName
 * @param {string} eventName
 * @param {unknown} data
 */
const publishToExchange = async (exchangeName, eventName, data) => {
  const ch = await connect();
  await ch.assertExchange(exchangeName, "fanout", { durable: true });
  ch.publish(
    exchangeName,
    "",
    Buffer.from(JSON.stringify({ eventName, data }))
  );
};

export { publishToQueue, publishToExchange };
