import Phaser from 'phaser';
import { gameConfig } from './game/GameConfig';
import { initMobileGuard } from './mobileGuard';
import { initReadingLayer } from './game/systems/ReadingLayer';
import { languageFromQuery } from './game/i18n';
import { StateManager } from './game/systems/StateManager';
import { THEME_IDS, buildTheme } from './game/systems/musicThemes';
import { MASTER_VOLUME, THEME_VOLUME } from './game/systems/AudioSystem';
import { installKeyEventDedupe } from './game/ui/keyInput';
import { initMobilePresentation } from './game/ui/mobilePresentation';
import { AnalyticsSystem } from './game/systems/AnalyticsSystem';
import { installAnalyticsInstrumentation } from './game/systems/analyticsInstrumentation';
import { onStorageFailure } from './game/systems/SaveSystem';
import { initUsageNotice } from './game/ui/usageNotice';
import { sessionJournal, phaseForScene } from './game/systems/SessionJournal';
import { initSessionJournalNotice } from './game/ui/sessionJournalNotice';

/**
 * Public landing handoff: the IT landing links to /play/?lang=it and the EN
 * landing to /play/?lang=en. Honour only known codes; anything else (or no
 * param) keeps the saved/default language. Reuses the existing i18n +
 * persistence — no parallel language system, no personal data.
 */
const requestedLang = languageFromQuery(window.location.search);
if (requestedLang) StateManager.setLanguage(requestedLang);

/**
 * Prima di creare il gioco: una pressione di tasto deve valere un'azione
 * anche quando i fotogrammi crollano. Il perché è in keyInput.ts, con le
 * misure. Va installata qui perché vale per ogni scena, comprese quelle
 * che non esistono ancora.
 */
installKeyEventDedupe();
initMobilePresentation();
installAnalyticsInstrumentation(StateManager, AnalyticsSystem,
  () => ({ language: StateManager.language, mode: StateManager.gameMode }), window);
if (import.meta.env.VITE_ANALYTICS_PROVIDER === 'first-party') {
  initUsageNotice(AnalyticsSystem);
}
if (AnalyticsSystem.provider === 'first-party') {
  AnalyticsSystem.track('game_opened');
  window.setInterval(() => { void AnalyticsSystem.flush(); }, 10000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void AnalyticsSystem.flush();
  });
  // The instrumentation records abandonment on pagehide, after the tab
  // may already have become hidden. Give those counters a chance to flush.
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) void AnalyticsSystem.flush();
  });
}
/**
 * TEL-01 · v5.5 — `interface_error` e `accessibility_used` esistevano nello
 * schema, nell'allowlist di produzione e nella dashboard, ma nessuno in `src/`
 * li emetteva. Qui sono collegati ai segnali che il gioco già produce, senza
 * nuovi dati: cinque codici chiusi e quattro impostazioni chiuse.
 *
 * `audio` resta non collegato: l'unico `catch` del sottosistema audio copre una
 * sorgente già ferma, che non è un guasto. Meglio un codice inutilizzato di un
 * codice che conta la cosa sbagliata.
 */
function installInterfaceSignals(): void {
  onStorageFailure(() => AnalyticsSystem.interfaceError('storage'));
  window.addEventListener('error', () => AnalyticsSystem.interfaceError('unexpected'));
  window.addEventListener('unhandledrejection', () => AnalyticsSystem.interfaceError('unexpected'));
  // Perdita del contesto WebGL: è il guasto di rendering che si può riconoscere
  // davvero, invece di dedurlo dal testo di un messaggio d'errore.
  document.addEventListener('webglcontextlost', () => AnalyticsSystem.interfaceError('render'), true);
  // Le impostazioni persistenti si rileggono a ogni inizio sessione, non una
  // volta all'avvio della pagina: una impostazione tenuta accesa vale in tutte
  // le sessioni, e la deduplica per sessione resta l'unica regola.
  AnalyticsSystem.setAccessibilityProbe(() => [
    ...(StateManager.reducedMotion ? ['reduced_motion' as const] : []),
    ...(StateManager.textSpeed === 'instant' ? ['instant_text' as const] : [])
  ]);
  StateManager.on('reduced-motion-changed', (reduced: unknown) => {
    if (reduced === true) AnalyticsSystem.accessibilityUsed('reduced_motion');
  });
  StateManager.on('text-speed-changed', (speed: unknown) => {
    if (speed === 'instant') AnalyticsSystem.accessibilityUsed('instant_text');
  });
  document.getElementById('reading-toggle')?.addEventListener('click',
    () => AnalyticsSystem.accessibilityUsed('reading_layer'));
  // `keyboard_navigation` resta nel vocabolario ma senza emettitore: la prima
  // versione contava ogni pressione di Tab, cioè la navigazione ordinaria da
  // tastiera, e la faceva figurare come attivazione di un'impostazione di
  // accessibilità. Il riquadro e l'informativa dicono «impostazioni»: meglio un
  // valore non usato di un valore che conta un'altra cosa.
}
installInterfaceSignals();
if (import.meta.env.DEV) {
  (window as unknown as { playerTelemetry?: unknown }).playerTelemetry = {
    snapshot: () => AnalyticsSystem.snapshot(), diagnostics: () => ({ ...AnalyticsSystem.diagnostics })
  };
}

const game = new Phaser.Game(gameConfig);
sessionJournal.setContextProvider(() => {
  const scene=game.scene.getScenes(true)[0], data=scene?.sys.settings.data as {caseId?:string}|undefined;
  return {language:StateManager.language,mode:StateManager.gameMode,phase:phaseForScene(scene?.sys.settings.key??'Title'),
    caseId:data?.caseId,difficulty:StateManager.difficulty,mission:StateManager.mission,audience:StateManager.audience,sessionMinutes:StateManager.sessionMinutes};
});
AnalyticsSystem.setRawObserver(payload=>sessionJournal.observe(payload));
sessionJournal.restore();
initSessionJournalNotice(AnalyticsSystem,()=>{
  const states=game.scene.getScenes(true).map(scene=>({scene,pointer:scene.input.enabled,keyboard:scene.input.keyboard?.enabled}));
  for(const {scene} of states){scene.input.enabled=false;if(scene.input.keyboard)scene.input.keyboard.enabled=false;}
  return ()=>{for(const {scene,pointer,keyboard} of states){if(!scene.sys.isActive())continue;scene.input.enabled=pointer;if(scene.input.keyboard&&keyboard!==undefined)scene.input.keyboard.enabled=keyboard;}};
});
if(sessionJournal.supported){
  for(const type of ['pointerdown','keydown','touchstart'])window.addEventListener(type,()=>sessionJournal.noteActivity(),{passive:true});
  window.setInterval(()=>{sessionJournal.heartbeat(document.visibilityState==='visible',document.hasFocus());void sessionJournal.flush();},10000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){sessionJournal.record('ui_action',{action:'tab_hidden'});void sessionJournal.flush();}});
  window.addEventListener('pagehide',()=>{sessionJournal.record('recording_stopped',{action:'pagehide'});void sessionJournal.flush();});
}
// Debug/test handle only — no data leaves the browser. Used by the opt-in
// layout smoke to read real canvas-object bounds (buttons are drawn on the
// canvas, not the DOM, so bounding-box checks need the live Phaser instance).
(window as unknown as { game?: Phaser.Game }).game = game;

/**
 * Stessa ragione, per la musica: i temi sono codice che genera suono, e
 * l'unico modo di verificare che un tema non sia muto — o identico a un
 * altro — è renderizzarlo con un AudioContext vero. Lo smoke audio li rende
 * offline da qui. È la funzione già inclusa nel bundle, non un dato in più:
 * niente lascia il browser.
 */
(window as unknown as {
  audioProbe?: { buildTheme: typeof buildTheme; themeIds: string[]; masterVolume: number; themeVolume: number };
}).audioProbe = {
  buildTheme,
  themeIds: THEME_IDS,
  // i guadagni veri della catena, così lo smoke non li ricopia
  masterVolume: MASTER_VOLUME,
  themeVolume: THEME_VOLUME
};
initMobileGuard();
initReadingLayer();
