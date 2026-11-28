/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  Babel configuration
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  WHAT THIS FILE DOES:
 *  Configures the JavaScript compiler. `babel-preset-expo` is the official
 *  Expo preset and enables JSX, modern JavaScript syntax and Hermes
 *  optimizations required by React Native (Expo SDK 58).
 * ============================================================================
 */

module.exports = function (api) {
  // Cache the evaluated configuration for faster subsequent builds.
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
  };
};
