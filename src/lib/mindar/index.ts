// MindAR Three.js Client Loader & Capability Checks
export interface BrowserArCapabilities {
  hasGetUserMedia: boolean;
  hasWebGL: boolean;
  isSecureContext: boolean;
}

export function checkBrowserArCapabilities(): BrowserArCapabilities {
  if (typeof window === 'undefined') {
    return {
      hasGetUserMedia: false,
      hasWebGL: false,
      isSecureContext: false,
    };
  }

  const hasGetUserMedia = !!(
    navigator.mediaDevices && navigator.mediaDevices.getUserMedia
  );

  let hasWebGL = false;
  try {
    const canvas = document.createElement('canvas');
    hasWebGL = !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    hasWebGL = false;
  }

  const isSecureContext =
    window.isSecureContext ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  return {
    hasGetUserMedia,
    hasWebGL,
    isSecureContext,
  };
}

// Wrapper for MindAR Three.js integration
export async function loadMindARThree() {
  if (typeof window === 'undefined') {
    throw new Error('MindAR can only be loaded in a browser environment');
  }
  const mod = await import('./mindar-image-three.prod.js');
  return mod.MindARThree;
}
