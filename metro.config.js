// Learn more: https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// ed25519-hd-key → create-hmac → cipher-base requires Node "stream" / "string_decoder".
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  stream: require.resolve('stream-browserify'),
  string_decoder: require.resolve('string_decoder'),
  events: require.resolve('events'),
};

module.exports = config;
