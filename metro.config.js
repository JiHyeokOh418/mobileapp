// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require("nativewind/metro")

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, {
    input: "./src/global.css",
    // 1rem = 16dp → tailwind 기본 스케일(p-4 = 16, w-11 = 44)이 dp 와 1:1 로 맞는다 (NativeWind 기본값은 14)
    inlineRem: 16,
});
