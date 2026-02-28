const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);

// Excluir .svg de assetExts y agregarlo a sourceExts
const assetExts = config.resolver.assetExts.filter(ext => ext !== 'svg');
const sourceExts = [...config.resolver.sourceExts, 'svg'];

config.transformer.babelTransformerPath = require.resolve('react-native-svg-transformer');
config.resolver.assetExts = assetExts;
config.resolver.sourceExts = sourceExts;

module.exports = config;
