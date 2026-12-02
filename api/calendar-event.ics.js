// Generates a plain .ics file on the fly from query params — both the web
// and mobile apps just link here (Linking.openURL on mobile, a plain <a
// href> on web) instead of needing a native calendar module on either
// platform: every OS already knows how to open a text/calendar response
// into its own calendar app. date/time are Qatar local time (this is a
// Qatar-only business); converted to UTC (Qatar is a fixed UTC+3, no DST)
// so the event lands at the right time regardless of the viewer's own
// device timezone.
function toIcsUtc(dateStr, timeStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  // Qatar is UTC+3 year-round — subtracting 3 hours converts local to UTC.
  const utc = new Date(Date.UTC(y, m - 1, d, hh - 3, mm, 0));
  return utc.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function escapeIcsText(s) {
  return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export default function handler(req, res) {
  const { title, date, time, durationMinutes, location, description } = req.query;
  if (!title || !date || !time) {
    res.status(400).send('Missing required params: title, date, time');
    return;
  }
  const start = toIcsUtc(date, time);
  const durMin = Number(durationMinutes) > 0 ? Number(durationMinutes) : 60;
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const endUtcDate = new Date(Date.UTC(y, m - 1, d, hh - 3, mm + durMin, 0));
  const end = endUtcDate.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const uid = `${Date.now()}-${Math.random().toString(36).slice(2)}@sndkqa.com`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SNDK//Booking//AR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${now}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcsText(title)}`,
    location ? `LOCATION:${escapeIcsText(location)}` : null,
    description ? `DESCRIPTION:${escapeIcsText(description)}` : null,
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean).join('\r\n');

  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="sndk-appointment.ics"');
  res.status(200).send(ics);
}
