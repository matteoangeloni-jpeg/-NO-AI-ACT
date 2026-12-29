/**
 * DIS-01 · CATEGORIE DI DISPOSITIVO RICAVATE DALLA SOLA RICHIESTA.
 *
 * Il gioco non legge niente dal dispositivo e non invia niente di nuovo: il
 * collector ricava queste categorie dalle intestazioni che il browser manda
 * da sé con la POST che già fa (User-Agent e i client hint a bassa entropia,
 * che Chrome invia senza che nessuno li chieda). Nessuna richiesta di hint
 * aggiuntivi ad alta entropia, nessuna lettura JavaScript di schermo, memoria,
 * processori o font: quelle sarebbero «accesso a informazioni nel terminale»
 * ai sensi dell'art. 5(3) ePrivacy e richiederebbero consenso.
 *
 * Di ogni richiesta resta solo la categoria: User-Agent grezzo e indirizzo IP
 * non entrano mai nel database, e il paese arriva già calcolato da Cloudflare.
 * Le categorie sono chiuse e grossolane apposta: finiscono in contatori
 * marginali separati per dimensione, mai in una tupla per sessione, quindi
 * non si possono ricomporre in un'impronta del dispositivo.
 */
export const DEVICE_DIMENSIONS = ['deviceClass', 'osFamily', 'browserFamily', 'country'] as const;
export type DeviceDimension = typeof DEVICE_DIMENSIONS[number];
export const DEVICE_CLASSES = Object.freeze(['mobile', 'tablet', 'desktop', 'other'] as const);
export const OS_FAMILIES = Object.freeze(['android', 'ios', 'windows', 'macos', 'linux', 'chromeos', 'other'] as const);
export const BROWSER_FAMILIES = Object.freeze(['chrome', 'edge', 'firefox', 'safari', 'samsung', 'opera', 'other'] as const);
/** Paese non riconosciuto, rete anonimizzante o intestazione assente. */
export const UNKNOWN_COUNTRY = 'ZZ';
export type DeviceClass = typeof DEVICE_CLASSES[number];
export type OsFamily = typeof OS_FAMILIES[number];
export type BrowserFamily = typeof BROWSER_FAMILIES[number];
export interface DeviceProfile {
  readonly deviceClass: DeviceClass;
  readonly osFamily: OsFamily;
  readonly browserFamily: BrowserFamily;
  /** ISO 3166-1 alpha-2 maiuscolo, oppure ZZ. */
  readonly country: string;
}
/** Valori ammessi per dimensione: il database vincola la dimensione, non il valore. */
export const DEVICE_VALUES: Readonly<Record<DeviceDimension, (value: string) => boolean>> = Object.freeze({
  deviceClass: value => (DEVICE_CLASSES as readonly string[]).includes(value),
  osFamily: value => (OS_FAMILIES as readonly string[]).includes(value),
  browserFamily: value => (BROWSER_FAMILIES as readonly string[]).includes(value),
  country: value => /^[A-Z]{2}$/.test(value)
});
/** Ultimo filtro prima della scrittura: una categoria che non e' nell'elenco non entra. */
export function validDeviceValue(dimension: DeviceDimension, value: unknown): value is string {
  return typeof value === 'string' && DEVICE_VALUES[dimension](value);
}
export const UNKNOWN_PROFILE: DeviceProfile = Object.freeze({ deviceClass: 'other', osFamily: 'other', browserFamily: 'other', country: UNKNOWN_COUNTRY });

function hint(request: Request, name: string): string {
  // I client hint arrivano fra virgolette: Sec-CH-UA-Platform: "Android".
  return (request.headers.get(name) ?? '').replace(/^"|"$/g, '').trim().toLowerCase();
}
function deviceClass(ua: string, mobile: string, platform: string): DeviceClass {
  // Ordine: prima i modelli dichiarati nello UA, poi l'hint esplicito, e solo
  // alla fine l'euristica «Android senza Mobile», che da sola scambierebbe per
  // tablet un telefono il cui UA ridotto ha perso il token «Mobile».
  if (/\bipad|tablet|playbook|\bsilk\b|kindle|nexus (?:7|9|10)|sm-t\d/.test(ua)) return 'tablet';
  if (mobile === '?1') return 'mobile';
  if (/\bandroid\b/.test(ua) && !/\bmobi/.test(ua)) return 'tablet';
  if (/\bmobi|iphone|ipod|windows phone|\bwpdesktop\b/.test(ua)) return 'mobile';
  if (mobile === '?0' || /windows nt|macintosh|mac os x|x11|\bcros\b|\blinux\b/.test(ua)) return 'desktop';
  if (['windows', 'macos', 'linux', 'chrome os', 'chromeos'].includes(platform)) return 'desktop';
  if (['android', 'ios'].includes(platform)) return 'mobile';
  return 'other';
}
function osFamily(ua: string, platform: string): OsFamily {
  // Il client hint vince quando c'è: è la dichiarazione esplicita del browser.
  if (platform === 'android') return 'android';
  if (platform === 'ios' || platform === 'ipados') return 'ios';
  if (platform === 'windows') return 'windows';
  if (platform === 'macos') return 'macos';
  if (platform === 'chrome os' || platform === 'chromeos') return 'chromeos';
  if (platform === 'linux') return 'linux';
  // Ordine obbligato: lo UA di Android contiene anche «Linux», e quello di
  // iPadOS 13+ si dichiara «Macintosh». La seconda resta un'imprecisione nota.
  if (/\bandroid\b/.test(ua)) return 'android';
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/windows nt|windows phone/.test(ua)) return 'windows';
  if (/\bcros\b/.test(ua)) return 'chromeos';
  if (/mac os x|macintosh/.test(ua)) return 'macos';
  if (/\blinux\b|x11|ubuntu|android/.test(ua)) return 'linux';
  return 'other';
}
function browserFamily(ua: string): BrowserFamily {
  // Ordine obbligato: Edge dice «Chrome», Chrome dice «Safari».
  if (/\bedg(?:e|a|ios)?\//.test(ua)) return 'edge';
  if (/samsungbrowser/.test(ua)) return 'samsung';
  if (/\bopr\/|\bopera|\bopt\//.test(ua)) return 'opera';
  if (/firefox\/|\bfxios\//.test(ua)) return 'firefox';
  if (/chrome\/|\bcrios\/|chromium\//.test(ua)) return 'chrome';
  if (/safari\//.test(ua)) return 'safari';
  return 'other';
}
function country(request: Request): string {
  // Cloudflare consegna il paese già calcolato: l'IP non viene letto né scritto.
  const value = (request.headers.get('CF-IPCountry') ?? '').toUpperCase();
  return /^[A-Z]{2}$/.test(value) && !['T1', 'XX', 'ZZ'].includes(value) ? value : UNKNOWN_COUNTRY;
}
/** Categoria sola: nessun valore grezzo esce da questa funzione. */
export function deviceProfile(request: Request): DeviceProfile {
  const ua = (request.headers.get('User-Agent') ?? '').slice(0, 512).toLowerCase();
  const platform = hint(request, 'Sec-CH-UA-Platform');
  const mobile = hint(request, 'Sec-CH-UA-Mobile');
  return Object.freeze({
    deviceClass: deviceClass(ua, mobile, platform),
    osFamily: osFamily(ua, platform),
    browserFamily: browserFamily(ua),
    country: country(request)
  });
}
