export function shouldDismissNotificationSwipe(dx: number, width: number, alreadyOpen: boolean) {
  return width > 0 && dx < 0 && dx + (alreadyOpen ? -72 : 0) <= -Math.max(160, width * 0.75);
}
