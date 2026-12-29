const UK = 'Europe/London';

/** 29 December 2026 */
export const ukDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: UK });

/** 29 December 2026 at 14:05 */
export const ukDateTime = (d: Date) => `${ukDate(d)} at ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: UK })}`;

/** 2026-12-29 14:05:09 UTC */
export const utc = (d: Date) => `${d.toISOString().slice(0, 19).replace('T', ' ')} UTC`;
