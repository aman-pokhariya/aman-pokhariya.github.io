// Fills every <time data-local-time="Asia/Kolkata"> with the current time in
// that zone, and keeps it right by updating on each new minute.

for (const element of document.querySelectorAll<HTMLTimeElement>('[data-local-time]')) {
  const timeZone = element.dataset.localTime;
  const clock = element.querySelector<HTMLElement>('[data-clock]') ?? element;
  const format = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone });
  const iso = new Intl.DateTimeFormat('en-CA', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone,
  });

  const update = () => {
    const now = new Date();
    clock.textContent = format.format(now);
    element.dateTime = iso.format(now);
  };

  update();
  // Wait for the start of the next minute, then tick once a minute.
  window.setTimeout(
    () => {
      update();
      window.setInterval(update, 60_000);
    },
    60_000 - (Date.now() % 60_000),
  );
}
