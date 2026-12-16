const path = require('path');

// 앱이 babel-preset-expo 를 직접 의존하지 않아 EAS 설치에서는 이름으로 못 찾는다
const presetExpoDir = path.dirname(
  require.resolve('babel-preset-expo/package.json', {
    paths: [path.dirname(require.resolve('expo/package.json'))],
  }),
);
const transformTypescript = require.resolve('@babel/plugin-transform-typescript', {
  paths: [presetExpoDir],
});
const cssInteropDir = path.dirname(
  require.resolve('react-native-css-interop/package.json', {
    paths: [path.dirname(require.resolve('nativewind/package.json'))],
  }),
);

module.exports = function (api) {
  api.cache(true);
  return {
    presets: [[presetExpoDir, { jsxImportSource: 'nativewind' }]],
    // nativewind/babel 프리셋을 옮긴 것: 그 프리셋은 의존성에 없는 react-jsx 플러그인을 이름으로 불러 EAS 에서 못 찾는다
    plugins: [
      require(path.join(cssInteropDir, 'dist/babel-plugin')).default,
      [
        require.resolve('@babel/plugin-transform-react-jsx', { paths: [presetExpoDir] }),
        { runtime: 'automatic', importSource: 'react-native-css-interop' },
      ],
      'react-native-reanimated/plugin',
    ],
    overrides: [
      {
        // 워크스페이스 패키지(packages/*)의 `declare` 필드 문법을 Metro 가 변환하도록 한다
        test: (fileName) =>
          !!fileName && fileName.includes(`${path.sep}packages${path.sep}`) && /\.tsx?$/.test(fileName),
        plugins: [[transformTypescript, { allowDeclareFields: true, allowNamespaces: true }]],
      },
    ],
  };
};
