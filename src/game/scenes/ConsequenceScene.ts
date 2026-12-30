import Phaser from 'phaser';
import { getCase } from '../data/cases';
import type { CaseData, Classification, IndicatorState, Measure, OutcomeQuality, ReportOutcome } from '../data/types';
import { consequenceFor, noteFor, territoryEffect } from '../systems/CaseSystem';
import { NOTE_BOX } from './consequenceLayout';
import { AudioSystem } from '../systems/AudioSystem';
import { INDICATOR_KEYS, randomComment } from '../systems/IndicatorSystem';
import { StateManager } from '../systems/StateManager';
import { ReadingLayer } from '../systems/ReadingLayer';
import { Button } from '../ui/Button';
import { DiscussionPauseOverlay } from '../ui/DiscussionPauseOverlay';
import { Panel } from '../ui/Panel';
import { TypewriterText } from '../ui/TypewriterText';
import { L, caseText, fmt } from '../i18n';
import { COLORS, COLOR_STR, GAME_HEIGHT, GAME_WIDTH, textStyle } from '../ui/theme';
import { fadeInScene, reveal } from '../ui/motion';
import { addNoiseOverlay } from '../ui/backdrop';
import { STATE_MARKS, createStateFrame, stateBadge } from '../assets/procedural/visualStates';

interface ConsequenceParams {
  caseId: string;
  classification: Classification;
  measure: Measure;
  quality: OutcomeQuality;
  /** Esito a 4 livelli del rapporto: usato per allineare la dicitura allo stampo. */
  outcome?: ReportOutcome;
  cluesOk: boolean;
  before: IndicatorState;
  after: IndicatorState;
}

/**
 * Colore dell'intestazione per esito. Viene dal linguaggio comune degli
 * stati, non da una tabella locale: la conseguenza deve dire l'esito con
 * le stesse parole, la stessa forma e lo stesso colore del rapporto da cui
 * arriva, altrimenti il giocatore vede due esiti dove ce n'è uno.
 */
const OUTCOME_HEADER: Record<ReportOutcome, string> = {
  conforme: STATE_MARKS.conforme.color,
  parziale: STATE_MARKS.parziale.color,
  contestabile: STATE_MARKS.contestabile.color,
  non_conforme: STATE_MARKS.non_conforme.color
};

/** Esito della decisione: conseguenza narrativa + aggiornamento indicatori. */
export class ConsequenceScene extends Phaser.Scene {
  private params!: ConsequenceParams;
  private caseData!: CaseData;

  constructor() {
    super('Consequence');
  }

  init(data: ConsequenceParams): void {
    this.params = data;
    this.caseData = getCase(data.caseId);
  }

  create(): void {
    const cx = GAME_WIDTH / 2;
    const { quality, before, after } = this.params;
    const texts = caseText(this.caseData.id);
    const ui = L().ui.consequence;
    this.cameras.main.setBackgroundColor(COLOR_STR.carbon);
    fadeInScene(this, 250);
    AudioSystem.setMusicRole('debrief', this.caseData.id);
    addNoiseOverlay(this, 0.4);

    if (quality === 'wrong' && !StateManager.reducedMotion) {
      this.cameras.main.shake(220, 0.004);
    }

    // dicitura allineata allo stampo del rapporto (stessa vocabolario a 4 esiti);
    // fallback alla qualità a 3 livelli per retrocompatibilità
    const outcome = this.params.outcome;
    const headerText = outcome ? L().ui.outcomes[outcome] : ui.qualityPartial;
    const headerColor = outcome
      ? OUTCOME_HEADER[outcome]
      : quality === 'correct' ? COLOR_STR.ok : quality === 'partial' ? COLOR_STR.warning : COLOR_STR.alertText;

    /**
     * L'ESITO COME DISTINTIVO, non come parola colorata.
     *
     * L'intestazione era la parola dell'esito scritta nel colore
     * dell'esito: due segnali che sono lo stesso segnale. Il distintivo
     * porta glifo, trattamento della cornice e colore — e il trattamento è
     * lo stesso che il sigillo del rapporto ha appena usato, quindi la
     * conseguenza si riconosce come il seguito di quell'atto.
     */
    if (outcome) {
      const distintivo = stateBadge(this, cx, 60, outcome, { height: 34, fontSize: 18 });
      distintivo.setDepth(1);
    } else {
      this.add.text(cx, 60, headerText, textStyle(24, headerColor, { fontStyle: 'bold' })).setOrigin(0.5);
    }
    this.add
      .text(
        cx,
        92,
        fmt(ui.summary, {
          classification: L().classifications[this.params.classification],
          measure: L().measures[this.params.measure]
        }),
        textStyle(12, COLOR_STR.paperDim)
      )
      .setOrigin(0.5);

    // conseguenza narrativa — pannello superiore
    new Panel(this, cx - 190, 250, 620, 190);
    // G04: l'esito sul territorio segue la MISURA impartita, non il voto
    // complessivo (vedi territoryEffect). L'intestazione dice quale delle tre
    // vie si sta leggendo, così il riquadro non contraddice ciò che il
    // giocatore ha disposto.
    const effetto = territoryEffect(this.caseData, this.params.measure);
    const territoryLabel = effetto === 'continues' && this.caseData.partialMeasures.includes(this.params.measure)
      ? ui.territoryLabelPartial
      : ui.territoryLabel;
    const territoryText = consequenceFor(this.caseData, texts, this.params.measure, ui.territoryOverblock);
    this.add.text(cx - 480, 138, territoryLabel, textStyle(12, COLOR_STR.paperDim));
    const consequence = new TypewriterText(this, cx - 480, 176, 14, COLOR_STR.paper, 580);

    // nota investigativa — pannello DEDICATO, dimensionato per non far
    // fuoriuscire il testo: la nota più lunga è ~6 righe (vedi consequenceLayout
    // + tests/consequenceLayout.test.ts). Il feedback tipizzato è già nel rapporto.
    this.add.text(cx - 480, NOTE_BOX.labelY, ui.noteLabel, textStyle(12, COLOR_STR.paperDim));
    new Panel(this, cx - 190, NOTE_BOX.panelCenterY, NOTE_BOX.width, NOTE_BOX.height);
    /**
     * Il pannello della nota porta il TRATTAMENTO dell'esito: doppio se
     * l'atto regge, riempito a metà se regge in parte, interrotto se è
     * contestabile, barrato se non regge. È la gravità letta dalla forma,
     * sopra un pannello che altrimenti sarebbe identico in tutti e quattro
     * i casi.
     */
    if (outcome) {
      const cornice = createStateFrame(this, outcome, NOTE_BOX.width - 6, NOTE_BOX.height - 6);
      if (cornice) {
        this.add
          .image(cx - 190, NOTE_BOX.panelCenterY, cornice)
          .setDisplaySize(NOTE_BOX.width + 10, NOTE_BOX.height + 10)
          .setAlpha(0.7);
      }
    }
    const noteText = noteFor(texts, quality);
    const note = this.add
      .text(cx - 480, NOTE_BOX.textY, noteText, textStyle(NOTE_BOX.fontSize, quality === 'wrong' ? COLOR_STR.alertText : COLOR_STR.accentText, { wordWrap: { width: NOTE_BOX.wrapWidth }, lineSpacing: NOTE_BOX.lineSpacing }))
      .setAlpha(0);

    // pannello indicatori animati
    this.add.rectangle(cx + 330, 292, 320, 280, COLORS.carbon, 0.85).setStrokeStyle(1, COLORS.iron);
    const changeUi = L().gameplay;
    this.add.text(cx + 184, 164, changeUi.changes, textStyle(12, COLOR_STR.accentText));
    this.add.text(cx + 184, 190, `${changeUi.before} / ${changeUi.after} / ${changeUi.delta}`, textStyle(11.5, COLOR_STR.paperDim));
    const changeLines = INDICATOR_KEYS.map((key, index) => {
      const delta = after[key] - before[key];
      const value = `${before[key]}  →  ${after[key]}   (${delta > 0 ? '+' : ''}${delta})`;
      this.add.text(cx + 184, 224 + index * 48, L().indicators.labels[key], textStyle(11.5, COLOR_STR.paperDim));
      this.add.text(cx + 184, 241 + index * 48, value, textStyle(14, COLOR_STR.paper));
      return `${L().indicators.labels[key]}: ${changeUi.before} ${before[key]}, ${changeUi.after} ${after[key]}, ${changeUi.delta} ${delta > 0 ? '+' : ''}${delta}`;
    });

    // micro-commento
    const comment = this.add
      .text(cx + 190, 470, `» ${randomComment(quality)}`, textStyle(12.5, headerColor, { wordWrap: { width: 290 }, fontStyle: 'italic', lineSpacing: 4 }))
      .setAlpha(0);
    reveal(this, { targets: comment, alpha: 1, duration: 400, delay: 1400 });

    const nextLabel = quality === 'wrong' ? ui.nextWrong : ui.nextCorrect;
    const goNext = (): void => {
      this.scene.start('NormCard', { normId: this.caseData.normId, quality });
    };
    const nextBtn = new Button(this, cx, GAME_HEIGHT - 60, nextLabel, goNext, { width: 380 });
    nextBtn.setVisible(false);

    // pausa di discussione (v1.1, solo modalità docente): le tre domande del
    // caso per la classe, prima di passare alla norma. Nulla viene registrato.
    const pause = StateManager.teacherMode ? new DiscussionPauseOverlay(this, texts.debriefQuestions) : null;
    if (pause) {
      new Button(this, 240, GAME_HEIGHT - 60, L().ui.discussionPause.button, () => pause.toggle(), { width: 320, height: 40, fontSize: 13, variant: 'ghost' });
    }

    // Conseguenza e nota arrivano a macchina o in dissolvenza: lo strato di
    // lettura le pubblica per intero subito, perché un'animazione non è un
    // modo di leggere.
    ReadingLayer.setScene(headerText, [
      {
        text: fmt(ui.summary, {
          classification: L().classifications[this.params.classification],
          measure: L().measures[this.params.measure]
        })
      },
      { heading: territoryLabel, text: territoryText },
      { heading: ui.noteLabel, text: noteText },
      { heading: changeUi.changes, items: changeLines }
    ]);

    consequence.write(territoryText, () => {
      reveal(this, { targets: note, alpha: 1, duration: 300 });
      nextBtn.setVisible(true);
    });
    this.input.on('pointerdown', () => consequence.skip());
    // tastiera (v1.1): INVIO prosegue quando il pulsante è visibile e la
    // pausa di discussione non è aperta
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (nextBtn.visible && !pause?.isOpen) goNext();
    });
  }
}
