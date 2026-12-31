const app = require('./app.json');

module.exports = () => {
  const config = app.expo;
  const androidKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY;
  const iosKey = process.env.GOOGLE_MAPS_IOS_API_KEY;
  return {
    ...config,
    android: {
      ...config.android,
      config: {
        ...config.android?.config,
        ...(androidKey ? { googleMaps: { apiKey: androidKey } } : {}),
      },
    },
    ios: {
      ...config.ios,
      config: {
        ...config.ios?.config,
        ...(iosKey ? { googleMapsApiKey: iosKey } : {}),
      },
    },
  };
};
