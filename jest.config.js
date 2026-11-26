module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|@reduxjs/toolkit|immer|react-redux|@react-native-vector-icons|react-native-permissions|react-native-image-picker|react-native-keychain|@dr\\.pogodin/react-native-fs|@react-native-async-storage)/)',
  ],
};
