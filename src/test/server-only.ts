// Next's server-only marker is enforced by the bundler, not the Node test runner.
import { vi } from 'vitest';
vi.mock('server-only', () => ({}));
