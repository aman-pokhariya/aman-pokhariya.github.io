// Project videos. The play button is an ordinary link to the video file, so it
// works without JavaScript. With JavaScript, the video plays right where the
// picture is. Nothing is downloaded until someone presses play.

for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-video]')) {
  link.addEventListener('click', (event) => {
    // Ctrl, ⌘ or Shift + click still opens the file in a new tab or window.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();

    const video = document.createElement('video');
    video.src = link.href;
    video.controls = true;
    video.autoplay = true;
    video.muted = true; // the clips have no sound
    video.playsInline = true; // iPhones would open it full screen otherwise
    video.setAttribute('aria-label', link.dataset.videoLabel ?? 'Video');
    link.replaceWith(video);
    // The link is gone, so move keyboard focus to the player that replaced it.
    video.focus();
  });
}
