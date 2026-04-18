const { Client } = require('@elastic/elasticsearch');

let esClient = null;
let _isAvailable = false; // cached availability state

const getEsClient = () => {
  if (!esClient) {
    const node = process.env.ELASTICSEARCH_NODE || 'http://localhost:9200';

    esClient = new Client({
      node,
      ...(process.env.ELASTICSEARCH_API_KEY && {
        auth: { apiKey: process.env.ELASTICSEARCH_API_KEY },
      }),
      requestTimeout: 3000,  // 3s max per request
      sniffOnStart: false,    // don't auto-discover nodes (slows startup)
      sniffOnConnectionFault: false,
    });

    // One-time ping to set availability flag — non-blocking
    esClient.ping({ requestTimeout: 2000 })
      .then(() => {
        _isAvailable = true;
        console.log('✅ Elasticsearch connected');
      })
      .catch(() => {
        _isAvailable = false;
        console.warn('⚠️  Elasticsearch unavailable — full-text search will fall back to MongoDB text index');
      });
  }
  return esClient;
};

/** Returns true only if ES pinged successfully on startup */
const isEsAvailable = () => _isAvailable;

/** Mark ES as down if a runtime request fails */
const setEsUnavailable = () => {
  if (_isAvailable) {
    _isAvailable = false;
    console.warn('⚠️  Elasticsearch marked as unavailable due to runtime failure');
  }
};

module.exports = { getEsClient, isEsAvailable, setEsUnavailable };
