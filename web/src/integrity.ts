/** SHA-256 of the file, computed in the browser before anything is uploaded. */
export async function sha256Hex(file: File): Promise<string> {
  const bytes = await file.arrayBuffer()
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export function shortHash(hash: string): string {
  return `${hash.slice(0, 12)}…${hash.slice(-8)}`
}