require('dotenv').config();
const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const {
  Client,
  TopicCreateTransaction,
  TopicMessageSubmitTransaction,
  PrivateKey,
  AccountId,
} = require('@hashgraph/sdk');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Multer: store file in memory
const storage = multer.memoryStorage();
const upload = multer({ storage });

// In-memory log of registrations
const registrations = [];

// Init Hedera client
function getClient() {
  const accountId = AccountId.fromString(process.env.HEDERA_ACCOUNT_ID);
  const privateKey = PrivateKey.fromStringDer(process.env.HEDERA_PRIVATE_KEY);
  const client = Client.forTestnet();
  client.setOperator(accountId, privateKey);
  return { client, privateKey };
}

// POST /api/register — upload dataset and register hash on Hedera
app.post('/api/register', upload.single('dataset'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const { datasetName, description, author } = req.body;
    const fileBuffer = req.file.buffer;
    const fileName = req.file.originalname;
    const fileSize = req.file.size;
    const mimeType = req.file.mimetype;

    // Compute SHA-256 hash
    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    // Build metadata object
    const metadata = {
      datasetName: datasetName || fileName,
      description: description || '',
      author: author || 'Unknown',
      fileName,
      fileSize,
      mimeType,
      hash,
      timestamp: new Date().toISOString(),
    };

    // Submit to Hedera
    const { client, privateKey } = getClient();

    // Create a topic (in production you'd reuse one topic)
    const topicTx = await new TopicCreateTransaction()
      .setTopicMemo('AI Dataset Integrity Registry')
      .execute(client);
    const topicReceipt = await topicTx.getReceipt(client);
    const topicId = topicReceipt.topicId.toString();

    // Submit message
    const msgTx = await new TopicMessageSubmitTransaction()
      .setTopicId(topicId)
      .setMessage(JSON.stringify(metadata))
      .freezeWith(client)
      .sign(privateKey);
    const msgResponse = await msgTx.execute(client);
    const msgReceipt = await msgResponse.getReceipt(client);

    const transactionId = msgResponse.transactionId.toString();

    const record = {
      ...metadata,
      topicId,
      transactionId,
      status: 'REGISTERED',
    };

    registrations.push(record);
    client.close();

    res.json({ success: true, record });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/verify — verify a file against a known hash
app.post('/api/verify', upload.single('dataset'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const { knownHash } = req.body;
    const hash = crypto.createHash('sha256').update(req.file.buffer).digest('hex');
    const match = hash === knownHash;
    res.json({ success: true, computedHash: hash, match });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/registrations — list all registered datasets
app.get('/api/registrations', (req, res) => {
  res.json(registrations);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
