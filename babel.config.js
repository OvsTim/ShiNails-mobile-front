module.exports = {
  plugins: [
    [
      'react-native-unistyles/plugin',
      {
        root: 'src',
      },
    ],
    ['babel-plugin-react-compiler'],
    [
      'module-resolver',
      {
        alias: {
          // This needs to be mirrored in tsconfig.json
          App: './App.tsx',
          AppLayer: './src/components/AppLayer/',
          AuthLayer: './src/components/AuthLayer/',
          OnboardLayer: './src/components/OnboardLayer/',
          QuizLayer: './src/components/QuizLayer/',
          TabLayer: './src/components/TabLayer/',
          api: './src/API/',
          appRedux: './src/redux/',
          assets: './src/assets/',
          common: './src/components/common/',
          components: './src/components/',
          context: './src/context/',
          hooks: './src/hooks/',
          navigation: './src/navigation/',
          scheme: './src/scheme/',
          types: './src/@types/',
          utils: './src/utils/',
        },
      },
    ],
    'react-native-worklets/plugin',
    '@babel/plugin-transform-export-namespace-from',
  ],
  presets: ['module:@react-native/babel-preset'],
};
