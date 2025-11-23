const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

config.resolver = config.resolver || {};
config.resolver.extraNodeModules = {
  ...(config.resolver.extraNodeModules || {}),
  'expo-router/assets/logotype.png': path.resolve(
    __dirname,
    'assets/expo-router/logotype.png'
  ),
  'expo-router/assets/unmatched.png': path.resolve(
    __dirname,
    'assets/expo-router/unmatched.png'
  ),
};

module.exports = config;
