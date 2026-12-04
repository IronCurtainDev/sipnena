let pendingNotice = "";

/** Queue a one-off confirmation to show on the studio library after routing. */
export function setStudioNotice(message: string) {
  pendingNotice = message;
}

/** Read and clear the queued confirmation. */
export function consumeStudioNotice() {
  const message = pendingNotice;
  pendingNotice = "";
  return message;
}
