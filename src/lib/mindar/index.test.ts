// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { checkBrowserArCapabilities, loadMindARThree } from './index';

describe('MindAR Capability & Loader Helper', () => {
  const originalMediaDevices = navigator.mediaDevices;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: originalMediaDevices,
      writable: true,
      configurable: true,
    });
  });

  it('detects missing getUserMedia when navigator.mediaDevices is undefined', () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: undefined,
      writable: true,
      configurable: true,
    });
    const caps = checkBrowserArCapabilities();
    expect(caps.hasGetUserMedia).toBe(false);
    expect(typeof caps.hasWebGL).toBe('boolean');
  });

  it('returns true for hasGetUserMedia when mediaDevices.getUserMedia exists', () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: vi.fn(),
      },
      writable: true,
      configurable: true,
    });

    const caps = checkBrowserArCapabilities();
    expect(caps.hasGetUserMedia).toBe(true);
  });

  it('correctly loads MindARThree from vendored bundle in browser environment', async () => {
    const MindARThree = await loadMindARThree();
    expect(MindARThree).toBeDefined();
    expect(typeof MindARThree).toBe('function');
  });
});
