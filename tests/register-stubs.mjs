/** Register test-only SDK stubs before test modules load. */
import { register } from 'node:module';
register('./stub-loader.mjs', import.meta.url);