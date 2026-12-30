/**
 * Coonty API Client
 * Set EXPO_PUBLIC_API_URL in .env to your deployed Neon Function URL (e.g. https://<branch>-coontyapi.neon.functions).
 * When EXPO_PUBLIC_API_URL is not set yet, calls gracefully return null so local state continues working seamlessly.
 */

export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, '');

export const isCloudBackendConfigured = (): boolean => Boolean(API_BASE_URL);

export async function apiRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: any;
    adminToken?: string;
  } = {}
): Promise<T | null> {
  if (!API_BASE_URL) return null;
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (options.adminToken) {
      headers.Authorization = `Bearer ${options.adminToken}`;
    }
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function uploadMediaFile(
  file: File,
  adminToken: string
): Promise<{ url: string; mediaType: 'image' | 'video' }> {
  const isVideo = file.type.startsWith('video/');

  // If Neon Functions API is live, upload directly to Neon Object Storage
  if (API_BASE_URL) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE_URL}/api/admin/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
      body: formData,
    });
    if (res.ok) {
      const data = await res.json();
      return { url: data.url, mediaType: data.mediaType };
    }
  }

  // Graceful local preview fallback before Neon deploy
  const objectUrl = URL.createObjectURL(file);
  return {
    url: objectUrl,
    mediaType: isVideo ? 'video' : 'image',
  };
}
