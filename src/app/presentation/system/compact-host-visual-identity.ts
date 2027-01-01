/** Deterministic visual sample shared by the scene, sky and scientific card. */
export function compactHostVisualSampleIndex(proceduralIdentity: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < proceduralIdentity.length; i += 1) {
    hash = Math.imul(hash ^ proceduralIdentity.charCodeAt(i), 0x01000193);
  }
  return (hash >>> 0) % 8;
}
