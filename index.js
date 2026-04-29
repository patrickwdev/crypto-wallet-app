// Must run before any route file (lazy require.context) loads crypto/stream deps.
import 'react-native-get-random-values';
import './polyfills/process-version';
import './polyfills/buffer-global';
import 'expo-router/entry';
