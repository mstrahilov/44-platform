// Older public uploads prefixed the stored basename with a millisecond timestamp.
// The original casing and punctuation may already have been lost in storage.
export function studioAudioDisplayName(originalName: string | null | undefined, audioUrl: string) {
  let name = originalName?.trim() || '';
  if (!name && audioUrl) {
    try {
      name = new URL(audioUrl, 'https://local.invalid').pathname.split('/').pop() || '';
      name = decodeURIComponent(name);
    } catch {
      name = audioUrl.split('?')[0].split('/').pop() || '';
    }
  }
  return name.replace(/^\d{13}-/, '');
}
