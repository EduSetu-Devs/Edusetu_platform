/**
 * EduSetu AI Provider Registry (Open/Closed & Dependency Inversion).
 * New AI providers extending BaseAIProvider can be registered via `registerAIProvider`
 * without modifying consumers.
 */
const BaseAIProvider = require('./ai/BaseAIProvider');
const MockAIProvider = require('./ai/MockAIProvider');
const OpenAIProvider = require('./ai/OpenAIProvider');

const mock = new MockAIProvider();
const openai = new OpenAIProvider();

const providerRegistry = new Map([
  ['mock', mock],
  ['openai', openai]
]);

/**
 * Register or replace an AI provider implementation.
 */
const registerAIProvider = (name, provider) => {
  if (!name || !(provider instanceof BaseAIProvider)) {
    throw new Error('Provider must extend BaseAIProvider');
  }
  providerRegistry.set(String(name).toLowerCase(), provider);
};

/**
 * Resolve an AI provider by configured name (defaults to 'mock').
 */
const getAIProvider = (name = process.env.AI_PROVIDER || 'mock') => {
  const key = String(name || 'mock').toLowerCase();
  return providerRegistry.get(key) || mock;
};

const hasRegisteredProvider = (name) => {
  if (!name) return false;
  return providerRegistry.has(String(name).toLowerCase());
};

module.exports = {
  BaseAIProvider,
  MockAIProvider,
  OpenAIProvider,
  registerAIProvider,
  getAIProvider,
  hasRegisteredProvider
};
