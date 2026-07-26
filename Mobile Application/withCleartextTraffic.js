const { withAndroidManifest } = require("@expo/config-plugins");

module.exports = function withCleartextTraffic(config) {
  return withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults.manifest;
    androidManifest.application[0].$["android:usesCleartextTraffic"] = "true";
    return config;
  });
};
