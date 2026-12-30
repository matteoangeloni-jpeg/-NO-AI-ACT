import type { Locale } from './index';
import { gameplayEn } from './gameplay';

/**
 * ENGLISH dictionary. Must mirror every key of the Italian source of truth.
 * Legal content: simplified educational version of Regulation (EU) 2024/1689,
 * as amended by Regulation (EU) 2026/1744.
 * Not legal advice.
 */
export const en: Locale = {
  gameplay: gameplayEn,
  mobile: { open: 'OPEN DOCUMENT', uncite: 'REMOVE CITATION', search: 'Search the archive', close: 'Close' },
  ui: {
    gameTitle: 'NO AI ACT',
    gameSubtitle: 'Simulator of an unregulated society',
    titleTagline: 'Evaluate AI use cases. Each decision affects public trust, innovation and rights. Goal: find a sustainable balance.',
    titleHeader: 'AUTOMATED MUNICIPAL REPUBLIC — YEAR 2032',
    textSpeed: {
      label: 'TEXT SPEED: {value}',
      modes: { slow: 'slow', normal: 'normal', instant: 'instant' }
    },
    typewriterHint: '▸ click, SPACE or ENTER to show the whole text at once',
    footerDisclaimer:
      'Simplified educational version of the AI Act (Reg. EU 2024/1689, as amended by Reg. EU 2026/1744). This is not legal advice.',
    menu: {
      continue: 'CONTINUE INVESTIGATION',
      newGame: 'NEW GAME',
      archive: 'NORM ARCHIVE',
      credits: 'CREDITS & LICENSES',
      reset: 'RESET SAVE DATA',
      audioOn: 'AUDIO: ON',
      audioOff: 'AUDIO: OFF',
      motionFull: 'ANIMATIONS: FULL',
      motionReduced: 'ANIMATIONS: REDUCED',
      crtOn: 'CRT EFFECT: ON',
      crtOff: 'CRT EFFECT: OFF',
      music: 'MUSIC: {value}',
      musicOn: 'MUSIC: ON',
      musicOff: 'MUSIC: OFF',
      sfx: 'SOUND FX: {value}',
      sfxOn: 'SOUND FX: ON',
      sfxOff: 'SOUND FX: OFF',
      language: 'LANGUAGE: ENGLISH',
      teacherOn: 'TEACHER MODE: ON',
      teacherOff: 'TEACHER MODE: OFF',
      teacherScope: "The teacher report is local; manage the optional record in the game bar.",
      resetDone: 'Save data cleared.',
      teachers: 'TEACHERS & CLASSROOM',
      resources: 'RESOURCES',
      settings: 'SETTINGS',
      resetConfirm: 'CONFIRM RESET?'
    },
    titleGroups: {
      settingsTitle: 'Settings',
      settingsPrivacy: "Local saves and optional aggregate statistics. Only with adult consent: a session record for 90 days; guided-path text requires separate consent. Withdraw, erase or export from the game bar.",
      teachersTitle: 'Teachers & classroom',
      classPreset: 'READY FOR THE CLASSROOM \u25b8',
      classPresetDone: 'Teacher mode on, text shown instantly.',
      classPresetNote: "Enables discussion pauses after each case and displays text immediately. No timer or group comparison. The optional session record requires consent in the game bar.",
      teachersNote: "The teacher report is local; manage the optional record in the game bar.",
      resourcesTitle: 'Resources',
      resourcesNote: 'In-game archive and glossary, plus the site guides (new tab).',
      close: 'CLOSE'
    },
    preload: {
      systemName: 'INTEGRATED CIVIC SYSTEM',
      steps: [
        'generating civic cartography…',
        'compiling signage…',
        'calibrating background noise…',
        'opening case archive…'
      ],
      accessGranted: 'inspectorate access: GRANTED'
    },
    map: {
      header: 'CIVIC MAP — AUTOMATED SYSTEMS NETWORK',
      progress: 'INSPECTOR AX · CASES CLOSED: {done}/{total}',
      statusOpen: '[ OPEN INCIDENT ]',
      statusDraft: '[ RESUME · {taken}/{total} decisions ]',
      statusDraftEvidence: '[ RESUME · exhibits opened ]',
      statusClosed: '[ CASE CLOSED ]',
      statusClosedOutcome: '[ CLOSED — {outcome} ]',
      statusSealed: '[ CASE FILE IMPOUNDED ]',
      sealedToast: 'Case file impounded. Access authorization denied.',
      alreadyClosedToast: '{code}: case file already closed.',
      finaleReadyToast: 'At least four case files are closed. The final report is available.',
      finaleButton: 'FINAL REPORT ▸',
      menuButton: 'MENU'
    },
    case: {
      fileLabel: 'CASE FILE {code}',
      examineButton: 'EXAMINE THE EXHIBITS ▸',
      backToMap: '◂ MAP'
    },
    context: {
      button: 'REVIEW CONTEXT',
      title: 'Case context',
      scenarioLabel: 'Case summary',
      objectiveLabel: 'Objective',
      objective: "Classify the system's risk under the AI Act and set the appropriate measure.",
      note: 'This panel only lets you review the case. It does not change the report or the classification.',
      closeToDecision: 'Back to decision',
      closeToEvidence: 'Back to evidence'
    },
    inspectorDesk: {
      evidencePhase: 'INSPECTOR DESK · EXHIBIT REVIEW',
      decisionPhase: 'INSPECTOR DESK · DRAFTING THE ACT',
      fileLabel: 'CASE FILE {code}',
      evidenceStatus: 'OPENED {opened}/{total} · CITED {cited}',
      citedStatus: 'CITED EVIDENCE {cited}',
      context: 'CASE FILE',
      compare: 'COMPARE [X]',
      norm: 'RULE',
      normLocked: 'RULE IN DECISION',
      archive: 'ARCHIVE',
      notebook: 'NOTEBOOK',
      terms: 'TERMS',
      compareTitle: 'COMPARE EXHIBITS',
      compareIntro: 'Two cited exhibits side by side. Comparing them does not flag either exhibit.',
      compareCounter: 'PAIR {current} OF {total}',
      compareSource: 'SOURCE',
      compareFunction: 'FUNCTION',
      compareUnknownSource: 'not stated',
      compareUnknownFunction: 'to assess',
      compareHint: 'Look for what corroborates, what conflicts and which source can better support the report.',
      comparePrev: 'PREVIOUS PAIR',
      compareNext: 'NEXT PAIR',
      compareCloseEvidence: 'Back to exhibits',
      compareCloseDecision: 'Back to decision',
      compareEmpty: 'Cite at least two exhibits before comparing them.'
    },
    caseNorm: {
      button: 'CASE RULE',
      supportNote: 'A useful rule to orient your reasoning in this case. Consulting it does not change the report or the decision.',
      relevantLabel: 'Relevant rule',
      referenceLabel: 'Reference',
      inShortLabel: 'In short',
      whyLabel: 'Why it matters in this case',
      whyFallback: 'This rule helps you assess the case, but the final decision depends on the evidence observed in the dossier.',
      continuityNote: 'Use the rule to orient your reasoning, then return to the decision and assess the dossier evidence.',
      close: 'Back to decision'
    },
    // AI Act concept labels (structural taxonomy in data/concepts.ts)
    concepts: {
      risk_based_approach: 'risk-based approach',
      prohibited_practices: 'prohibited practices',
      high_risk: 'high-risk systems',
      transparency: 'transparency',
      gpai: 'general-purpose AI (GPAI)',
      human_oversight: 'human oversight',
      data_governance: 'data governance',
      privacy_by_design: 'privacy by design',
      ai_literacy: 'AI literacy'
    },
    // Final learning report (v1.1): local only, never sent anywhere.
    learningReport: {
      header: 'WHAT YOU TAKE AWAY FROM THIS INVESTIGATION',
      title: 'Learning report',
      intro: 'An educational summary of your decisions, to see where you are solid and what to read next. It stays on your device: it is not sent anywhere.',
      scoreLabel: 'Case outcomes',
      scoreLine: '{correct} correct · {partial} partial · {wrong} to review — {completed} cases completed out of {total}',
      conceptsLabel: 'AI Act concepts encountered',
      strongestLabel: 'Strongest area',
      reviewLabel: 'Area to review',
      allSolid: 'None in particular: your decisions hold. Try a higher difficulty or a different path.',
      noneYet: 'No case completed in this run.',
      recommendedLabel: 'Three recommended reads from the site (free, open in a new tab)',
      linkFor: 'Read more: {concept} ▸',
      // labels parallel to the language's FALLBACK_LINKS (same order)
      generalLinkLabels: ['Education hub ▸', 'EU AI Act guide ▸', 'Glossary ▸'],
      performance: { strong: 'solid', mixed: 'to consolidate', weak: 'to review' },
      disclaimer: 'NO AI ACT is an educational simulation and simplifies Regulation (EU) 2024/1689, as amended by Regulation (EU) 2026/1744: this report describes your path in the game, not a certified competence, and it is not legal advice.',
      back: 'BACK TO FINAL REPORT'
    },
    // In-game teacher guide (v1.1): before/during/after structure + resources.
    teacherGuide: {
      button: 'TEACHER GUIDE ▸',
      title: 'Using NO AI ACT in class',
      intro: "The teacher report is local; manage the optional record in the game bar.",
      beforeTitle: 'Before the lesson',
      beforeText: 'Play one case yourself, pick the path (demo, lab or full) and set 2–3 objectives. The ready-made activities and the introductory lesson plan below give the AI Act framing before playing.',
      duringTitle: 'During',
      duringText: 'Project the game or let students play in pairs. With teacher mode on, a discussion pause appears after each case with questions for the class: compare decisions before moving on.',
      afterTitle: 'After',
      afterText: 'Open the teacher debrief from the final report: a summary of decisions, concepts encountered and questions. Export it as text or JSON and use it for written reflection or formative assessment.',
      resourcesLabel: 'Related resources (open in a new tab)',
      links: {
        activities_it: 'Classroom activities (IT)',
        lesson_it: 'Lesson plan (IT)',
        activities_en: 'Classroom activities (EN)',
        lesson_en: 'Lesson plan (EN)',
        activities_fr: 'Classroom activities (FR)',
        lesson_fr: 'Lesson plan (FR)',
        activities_de: 'Classroom activities (DE)', lesson_de: 'Introduction for teachers (DE)',
        activities_es: 'Classroom activities (ES)', lesson_es: 'Introduction for teachers (ES)',
        activities_pt: 'Classroom activities (PT)', lesson_pt: 'Introduction for teachers (PT)',
        activities_nl: 'Classroom activities (NL)', lesson_nl: 'Introduction for teachers (NL)'
      },
      close: 'Close'
    },
    // Game→site links (v1.2): internal pages, the game stays open.
    siteLinks: {
      button: 'SITE & RESOURCES ▸',
      title: 'Site & educational resources',
      intro: 'The site sections, by intent. They open in a new tab: the game stays open and nothing is recorded. You are always free to leave the game.',
      play: 'How the game works',
      hub: 'Educational hub',
      teacher: 'Teacher resources',
      guide: 'AI Act guide',
      glossary: 'Glossary',
      privacy: 'Privacy',
      backToSite: 'Back to site',
      close: 'Close'
    },
    // Discussion pause after each case (teacher mode only, v1.1).
    discussionPause: {
      button: 'DISCUSSION PAUSE ▸',
      title: 'Discussion pause',
      intro: 'Questions for the class about this case. Nothing is recorded: they are prompts to talk it through before the next file.',
      close: 'Resume'
    },
    decisionDebrief: {
      button: 'DECISION DEBRIEF',
      title: 'Decision debrief',
      intro: 'This panel helps you understand the reasoning without changing the score or the report.',
      yourChoiceLabel: 'Your choice',
      whyLabel: 'Why it is not fully correct',
      observeLabel: 'What to observe',
      normLabel: 'Related rule',
      howToLabel: 'How to reason in the next case',
      correctTitle: 'Consistent decision',
      keyElementLabel: 'Key element observed',
      whyCorrect: 'The decision is consistent with the dossier evidence and the related rule.',
      whyPartialWrong: 'The decision is not fully aligned with the dossier evidence. Review the key evidence, the related rule and the reasoning step required.',
      observeFallback: 'Review the relevant dossier evidence: the decision depends on the observed clues, not only on the abstract category.',
      howToFallback: 'Start from the concrete AI system, identify who is affected, connect the evidence to the rule, and only then choose classification, measure, subject and rationale.',
      conceptLabel: 'AI Act concept in this case',
      takeawayLabel: 'Learning takeaway',
      axes: {
        label: 'Effects of your decision',
        legal: { correct: 'fully legally valid', partial: 'partially legally valid', wrong: 'decision not valid' },
        rights: { strengthened: 'rights strengthened', mixed: 'rights balanced', weakened: 'rights weakened' },
        institution: { strengthened: 'public trust growing', mixed: 'public trust stable', weakened: 'public trust falling' }
      },
      learnMore: 'Read more on the site ▸',
      close: 'Close'
    },
    evidence: {
      header: 'CASE FILE {code} — EXHIBITS',
      instruction: 'Examine every exhibit, then cite the ones grounding the classification (at least 2).',
      citeNote: 'Citing an item adds it to the report, but it does not yet determine the final risk classification.',
      exhibit: 'EXHIBIT {num}',
      sealed: '[ SEALED ]\n\nclick to examine',
      cite: 'CITE IN REPORT ▢',
      cited: 'CITED IN REPORT ▣',
      allRevealedToast: 'Exhibits examined. Cite at least 2 exhibits to proceed.',
      contradictionButton: 'Check for conflict [C]',
      contradictionFound: 'Documentary contradiction: “{a}” refutes “{b}”.',
      contradictionNone: 'No recognized conflict among the cited exhibits. Compare what each source claims.',
      progress: 'Exhibits examined: {opened} of {total} · cited: {cited} (at least {min} needed)',
      progressReady: 'You have enough to work with: you can move to the classification.',
      citedConfirm: 'Cited "{title}" in the report.',
      proceedButton: 'PROCEED TO CLASSIFICATION ▸',
      backToEvidence: '◂ EXHIBITS',
      sourceLabel: 'SOURCE',
      sources: {
        amministrativa: 'administrative source',
        tecnica: 'technical source',
        vendor: 'vendor statement',
        reclamo: 'citizen complaint',
        pubblica: 'public communication',
        log: 'system log',
        interna: 'internal note'
      },
      stances: {
        supports_risk: 'shows the risk',
        minimizes_risk: 'downplays',
        ambiguous: 'ambiguous',
        contextual: 'context',
        concrete_effect: 'concrete effect',
        decisive: 'decisive evidence'
      }
    },
    decision: {
      stepBack: '◂ PREVIOUS STEP',
      stepBackHint: 'BACKSPACE goes back one step and makes it editable again.',
      step1: 'DECISION 1 OF 5 — CLASSIFICATION',
      step2: 'DECISION 2 OF 5 — CORRECTIVE MEASURE',
      step3: 'DECISION 3 OF 5 — RESPONSIBLE SUBJECT',
      step4: 'DECISION 4 OF 5 — REASONING',
      step5: 'DECISION 5 OF 5 — REVIEW AND SIGN',
      question5: 'Review the report before signing it.',
      cityState: 'STATE OF THE CITY',
      cityStateNote: 'As it stands now. The game does not preview what each choice would do.',
      sidebar: {
        cited: 'CITED EXHIBITS',
        soFar: 'DECISION SO FAR',
        pending: 'still to choose'
      },
      summary: {
        classification: 'Classification',
        measure: 'Measure',
        subject: 'Responsible subject',
        motivation: 'Reasoning',
        clues: 'Cited exhibits'
      },
      sign: 'SIGN THE REPORT ▸',
      signHint: 'ENTER signs the report. BACKSPACE goes back to the reasoning.',
      signNote: 'Signing does not mean you answered correctly: the assessment comes afterwards. Until you sign you can still change every choice.',
      question1: 'How does this system qualify under the AI Act?',
      question2: 'Which measure does the inspectorate order?',
      question3: 'To whom do you attribute the main obligations?',
      question4: 'On which reasoning do you ground the report?',
      contextNote:
        'Under the regulation, risk does not depend on the technology alone, but on the context of use, the purpose and the effects on people.',
      processNote: 'Final decision: classify the risk, then choose measure, responsible subject and rationale.',
      recorded: 'Classification recorded: {value}',
      keys5: 'keyboard: keys 1–5 to select',
      keys7: 'keyboard: keys 1–7 to select',
      keys3: 'keyboard: keys 1–3 to select',
      normsButton: 'CONSULT NORMS',
      normsHint: 'read-only — click outside or ESC to close',
      normsEmpty: 'No norm acquired yet.',
      termsButton: 'WHAT DO THESE MEAN?',
      termsTitle: 'THE TERMS IN THIS CHOICE',
      termsHint: 'Read-only. Close to return to your decision. It does not hint at the answer.',
      termsNoEntry: 'Not a category defined by the regulation: it is what falls outside the others.'
    },
    subjects: {
      provider: 'Provider (who develops the system)',
      deployer: 'Deployer (who uses it)',
      autorita: 'Public authority using it',
      responsabile_umano: 'Designated human supervisor',
      fornitore_esterno: 'External vendor'
    },
    report: {
      title: 'INSPECTION REPORT',
      evidenceLabel: 'EVIDENCE CITED',
      decisionLabel: 'DECISION',
      subjectLabel: 'RESPONSIBLE SUBJECT',
      motivationLabel: 'REASONING',
      incidentLabel: 'EVENT ON RECORD',
      dominantLabel: 'MAIN FINDING',
      secondaryLabel: 'SECONDARY FINDINGS',
      continueButton: 'CONTINUE ▸',
      noEvidence: 'no evidence cited',
      decisiveEvidenceLabel: 'DECISIVE EVIDENCE',
      decisiveEvidenceOk: 'the cited exhibits support the classification',
      decisiveEvidenceWeak: 'the cited exhibits are not enough to support the classification',
      reasonLabel: 'Outcome reason',
      reasons: {
        grounded: 'the cited evidence supports the classification and the measure is proportionate',
        classificazione: 'the system was classified under the wrong regime',
        prove: 'the order is open to challenge because the evidentiary basis is incomplete',
        misura_insufficiente: 'the proposed measure does not govern the main risk',
        eccesso_cautela: 'the classification is correct, but shutting everything down exceeds the necessary measure',
        soggetto: 'the classification is correct, but the responsible subject is wrong',
        trasparenza: 'the required transparency is missing: citizens cannot recognize the system or the content',
        motivazione: 'the decision is correct, but the reasoning is weak'
      },
      registry: {
        officeLabel: 'ISSUING OFFICE',
        fileLabel: 'CASE CODE',
        protocolLabel: 'PROTOCOL',
        dateLabel: 'DATE OF RECORD',
        statusLabel: 'CLASSIFICATION',
        status: 'FINAL ACT · UNCLASSIFIED',
        draftStatus: 'DRAFT · NOT YET FILED',
        stripNote: 'registration strip: the protocol number in bar form'
      },
      lessonLabel: 'LESSON OF THE CASE',
      analysisLabel: 'DECISION ANALYSIS',
      analysis: {
        conforme: 'The decision holds: classification, measure, responsible subject, and reasoning are supported by the decisive evidence.',
        parziale: 'The decision captures the core problem but stays incomplete —',
        contestabile: 'The decision is open to challenge —',
        non_conforme: 'The decision does not hold —'
      },
      issues: {
        wrong_classification: "the classification misses the system's context of use.",
        insufficient_measure: 'the proposed measure reduces the risk but does not govern it.',
        excessive_measure: 'the classification is correct, but the measure exceeds what is needed.',
        wrong_responsible_subject: 'accountability is assigned to the wrong subject.',
        weak_motivation: 'the reasoning is not supported by the cited evidence.',
        weak_evidence: 'the cited evidence is not enough to support the classification.',
        formal_human_oversight: 'human oversight stays formal, not effective.',
        missing_transparency: 'the transparency that would make the system recognisable is missing.',
        context_misread: "the system's context of use was misread.",
        proportionality_problem: 'the measure is not proportionate to the actual risk.'
      }
    },
    states: {
      sigillato: 'SEALED',
      aperto: 'OPENED',
      citato: 'CITED',
      prova_decisiva: 'DECISIVE EVIDENCE',
      contraddizione: 'CONTRADICTION',
      procedibile: 'ACTIONABLE'
    },
    normIdentities: {
      vietata: 'PROHIBITED PRACTICE',
      alto: 'HIGH RISK',
      trasparenza: 'TRANSPARENCY',
      biometria: 'ALLOWED ON CONDITIONS',
      gpai: 'GPAI MODEL'
    },
    outcomes: {
      conforme: 'COMPLIANT',
      parziale: 'PARTIALLY COMPLIANT',
      contestabile: 'OPEN TO CHALLENGE',
      non_conforme: 'NON-COMPLIANT'
    },
    errors: {
      classificazione: 'The classification does not match the regime provided by the regulation.',
      prove: 'The cited evidence does not ground the classification: the order can be challenged.',
      misura_insufficiente: 'The measure treats the symptom: the system keeps deciding.',
      eccesso_cautela: 'You switched off what needed governing. The service stops, the problem moves.',
      soggetto: 'Obligations attributed to someone who could not fulfil them: nobody answers.',
      trasparenza: 'Measures in place, citizens in the dark: trust is not rebuilt in the dark.',
      motivazione: 'The reasoning does not hold: the decision is right, its foundation is not.'
    },
    cityDossier: {
      title: 'CITY DOSSIER',
      subtitle: 'Systemic effects of decisions. Not a score: trends.',
      updatedLabel: 'City dossier updated',
      emptyHint: 'No case closed yet: the dossier stays stable.',
      openButton: 'CITY DOSSIER ▸',
      indicators: {
        publicTrust: 'Public trust',
        fundamentalRights: 'Fundamental rights',
        administrativeOpacity: 'Administrative opacity',
        litigationRisk: 'Litigation risk',
        serviceEfficiency: 'Service efficiency'
      },
      trends: {
        improving: 'improving',
        worsening: 'worsening',
        stable: 'stable',
        watch: 'under watch'
      }
    },
    incident: {
      header: 'URGENT TELEX — RESPONSE REQUIRED',
      hint: 'keyboard: keys 1–3 to respond',
      logged: 'Response filed: {value}'
    },
    consequence: {
      qualityCorrect: 'COMPLIANT DECISION',
      qualityPartial: 'PARTIAL DECISION',
      qualityWrong: 'NON-COMPLIANT DECISION',
      summary: 'Classification: {classification} · Measure: {measure}',
      territoryLabel: 'OUTCOME ON THE GROUND',
      territoryLabelPartial: "OUTCOME ON THE GROUND · THE MEASURE DID NOT STOP IT",
      territoryOverblock:
        "The system is switched off. The harm stops, and so does the service: cases go back to the old queues, and no one has checked where the system was going wrong.",
      noteLabel: 'INVESTIGATIVE NOTE',
      cityLabel: 'STATE OF THE CITY',
      cluesMismatch:
        'The exhibits cited in the report did not support the classification: the order can be challenged.',
      nextCorrect: 'NORM ACQUIRED ▸',
      nextWrong: 'CONSULT THE NORM ANYWAY ▸'
    },
    normCard: {
      democraticFunctionLabel: 'DEMOCRATIC FUNCTION',
      unlocked: 'NORM ACQUIRED TO THE ARCHIVE',
      subCorrect: 'This provision would have made the harm preventable or governable.',
      subWrong: 'The norm existed. In another Europe, someone would have applied it.',
      backToMap: '◂ BACK TO THE MAP',
      endOfShift: 'END OF SHIFT \u25b8',
      nextCase: 'NEXT CASE FILE ▸',
      disclaimer: 'simplified educational version'
    },
    archive: {
      title: 'NORM ARCHIVE — AI ACT',
      subtitle: 'Provisions acquired: {done}/{total} · simplified educational version',
      locked: 'NORM NOT YET\nACQUIRED',
      hint: 'click outside the card to close (or ESC)',
      searchIdle: 'Search the archive: just type a keyword (ESC to leave)',
      searchResults: '“{query}” — norms found: {n} · glossary: {g} · cases: {c}',
      searchNone: 'No results for “{query}” (BACKSPACE to edit)',
      back: '◂ BACK'
    },
    finale: {
      header: "INSPECTORATE'S FINAL REPORT",
      cityLabel: 'FINAL STATE OF THE CITY',
      newGame: 'NEW GAME',
      archive: 'NORM ARCHIVE',
      credits: 'CREDITS',
      debrief: 'TEACHER DEBRIEF ▸',
      learningReport: 'LEARNING REPORT ▸',
      privacyNote: {
        title: "Session record",
        text: "Local saves and optional aggregate statistics. Only with adult consent: a session record for 90 days; guided-path text requires separate consent. Withdraw, erase or export from the game bar."
      }
    },
    debrief: {
      title: 'TEACHER DEBRIEF — LOCAL REPORT',
      subtitle: "The teacher report is local; manage the optional record in the game bar.",
      casesLabel: 'CASES AND REPORTS',
      caseLine: '{title} — outcome: {outcome}',
      mainErrorLine: 'finding: {error}',
      noError: 'no finding',
      anatomyLabel: 'Case anatomy',
      anatomySignal: 'decisive signal',
      anatomyTrap: 'minimizing trap',
      anatomyTrapNone: 'no minimizing exhibit in this file',
      normsLine: 'Norms acquired: {done}/{total}',
      timeLine: 'Completion time: {minutes} min',
      timeUnknown: 'Completion time: not available',
      indicatorsLabel: 'FINAL INDICATORS',
      conceptsLabel: 'AI ACT CONCEPTS COVERED',
      questionsLabel: 'DISCUSSION QUESTIONS',
      reviewLabel: 'REVIEW SUGGESTION',
      reviewLine: 'Review the norm cards of cases with non-compliant or challengeable outcomes.',
      downloadJson: 'DOWNLOAD .JSON',
      downloadTxt: 'DOWNLOAD .TXT',
      print: 'PRINT',
      back: '◂ BACK TO THE REPORT',
      notCompleted: 'case not completed',
      missionLine: 'Mission: {mission}',
      difficultyLine: 'Difficulty: {difficulty}',
      privacyNote: "The teacher report is local; manage the optional record in the game bar.",
      recommendedHeader: 'RECOMMENDED PATHS',
      recommendedLine: '{name} · {duration} · {goal}'
    },
      sessionEnd: {
        title: 'END OF SHIFT',
        subtitle: '{mode} · {count} case files · about {minutes} min',
        subtitleOne: '{mode} · one case file · about {minutes} min',
        countCorrectOne: 'one closed well',
        countCorrect: '{n} closed well',
        countPartialOne: 'one halfway',
        countPartial: '{n} halfway',
        countWrongOne: 'one wrong',
        countWrong: '{n} wrong',
        recurring: 'The same slip {times} times. {error}',
        noRecurring: 'No mistake repeated itself in this shift.',
        normsTouched: 'Articles touched: {norms}',
        incompleteOne: 'One case file from the plan was left open. It stays on the map.',
        incomplete: '{count} case files from the plan were left open. They stay on the map.',
        quality: { correct: 'closed well', partial: 'halfway', wrong: 'wrong' },
        open: 'open',
        toMap: 'BACK TO THE MAP',
        learningReport: 'LEARNING REPORT \u25b8',
        debrief: 'TEACHER DEBRIEF \u25b8',
        note: 'Summary of the shift you just played. It stays on your device: nothing sent, no account.'
      },
      newGamePanel: {
        title: 'NEW GAME',
        subtitle: 'Choose how you want to play and how long you have. The plan is recomposed below, before you start.',
        modeLabel: 'MODE: {value}',
        audienceLabel: 'PROFILE: {value}',
        durationLabel: 'LENGTH: {value} min',
        planLine: '{count} case files · about {minutes} min · {difficulty} difficulty',
        planLineOne: 'one case file · about {minutes} min · {difficulty} difficulty',
        planLineFree: 'open map · {count} suggested case files · about {minutes} min',
        planLineFreeOne: 'open map · one suggested case file · about {minutes} min',
        overBudget: 'The first case file needs about {minutes} min: more than the time you picked.',
        nothingToReview: 'Nothing to review: no case file closed badly, so far. Pick another mode to start.',
        note: 'The time is an estimate used to compose the session. The game never measures or limits your real time.',
        reroll: 'DRAW AGAIN \u27f2',
        start: 'START \u25b8',
        modes: {
          turno: { name: 'Duty shift', desc: 'Your profile\'s case files, in sequence. The classic route: one desk, one queue of cases.' },
          libera: { name: 'Free investigation', desc: 'The city is open: open the case files in any order. The length only says how many are worth closing.' },
          sorpresa: { name: 'Surprise inspection', desc: 'Case files drawn at random from all of them, expert difficulty, no hints on the map.' },
          ripasso: { name: 'Review your mistakes', desc: 'Only the case files you closed badly or halfway. Available once there is at least one.' }
        }
      },
      audience: {
        // Restano i soli nomi e descrizioni dei profili: il pannello che li
        // mostrava ("per chi giochi") è confluito in NUOVA PARTITA, e le sue
        // etichette vivono sotto newGamePanel.
        modes: {
          casual: { name: 'On my own', desc: "You don't work in the field and want to understand the AI Act. Cases picked for clarity, not for a role." },
          pa: { name: 'Public administration', desc: 'Front desk, procurement and fraud detection: deciding with a system you did not write.' },
          scuola: { name: 'Schools and training', desc: 'Emotion recognition in class, adaptive platforms and general-purpose models.' },
          hr: { name: 'Human resources', desc: 'Hiring, rankings and general-purpose models used downstream.' }
        }
      },
    missions: {
      title: 'CHOOSE A PATH',
      subtitle: 'A path suggests recommended cases. You can still play them all.',
      recommendedTag: 'RECOMMENDED',
      durationLabel: 'duration',
      start: 'START PATH ▸',
      modes: {
        demo: { name: 'Quick demo', duration: '10–15 min', goal: 'Grasp the logic of the inspection report.' },
        lab: { name: 'Short lab', duration: '25–35 min', goal: 'Tell prohibited, high-risk and transparency apart.' },
        full: { name: 'Full path', duration: '45–60 min', goal: 'Audit, accountability, measures and reasoning.' },
        advanced: { name: 'Advanced path', duration: '60–75 min', goal: 'Ambiguous cases and regulatory boundaries (includes civic credit).' },
        pack: { name: 'Advanced cases', duration: '75–90 min', goal: 'More ambiguous cases: public chatbot, procurement, EdTech and GPAI.' }
      }
    },
    difficulty: {
      title: 'DIFFICULTY LEVEL',
      label: 'DIFFICULTY: {value}',
      modes: {
        base: { name: 'Basic', desc: 'Explicit instructions, hints after a mistake, more lenient grading.' },
        standard: { name: 'Standard', desc: 'Full report, balanced feedback. Recommended for the demo.' },
        expert: { name: 'Expert', desc: 'Few hints, terse feedback, strict on subject and reasoning.' }
      },
      hintLabel: 'RECONSIDER',
      hints: {
        classificazione: 'Reconsider the classification: compare purpose and context of use.',
        prove: 'Reconsider the cited exhibits: do they really support the classification?',
        misura_insufficiente: 'Is the measure proportionate to the main risk?',
        eccesso_cautela: 'Maybe no shutdown is needed: the system may require governance.',
        soggetto: 'Check the responsible subject: who holds the main obligation?',
        trasparenza: 'Mind transparency: can citizens recognize the system?',
        motivazione: 'Does the reasoning hold against the cited exhibits?'
      }
    },
    mobileGuard: {
      message: 'NO AI ACT is optimized for desktop or landscape tablet. Rotate your device or use a computer for the best experience.'
    },
    creditsScene: {
      title: 'CREDITS',
      heading: 'NO AI ACT',
      roleLabel: 'Concept and scientific direction',
      author: 'Matteo Angeloni',
      affiliation: 'PhD Student — University of Tuscia',
      note:
        'MADE WITH AI, NOT BY AI — voluntary disclosure: developed with AI\n' +
        'assistants, under the editorial and scientific responsibility of one person.\n' +
        'Procedural graphics and audio assets. Full licenses in the project files.',
      phdProgramme: 'Society in change: policies, rights and security',
      phdLink: 'PhD programme page ▸',
      universityLink: 'University of Tuscia ▸',
      independence: 'Independent project: not an official output of the university.',
      back: '◂ BACK TO TITLE'
    },
    toastPrefixes: {
      info: 'NOTICE',
      warning: 'WARNING',
      alert: 'ALERT',
      ok: 'RECORDED'
    },
    levels: {
      vietata: 'Prohibited practice',
      alto: 'High risk',
      trasparenza: 'Transparency',
      restrittivo: 'Restrictive conditions'
    }
  },

  briefing: {
    header: 'INSPECTORATE FOR ALGORITHMIC INCIDENTS',
    sub: 'CLASSIFIED BRIEFING — FILE AX/2032',
    body:
      'Year 2032. In this city, the AI Act never entered into force.\n\n' +
      'The city works. Queues do not exist, forms fill themselves in, ' +
      'decisions arrive before the questions do.\n\n' +
      'Nobody knows who decides anymore. Nobody knows how to appeal. ' +
      'Algorithmic incidents pile up in the archives like unanswered files.\n\n' +
      'You are the Inspector. Your mandate: investigate the incidents, classify ' +
      'the systems, impose the measures. For every closed case, the archive will ' +
      'return the norm that — elsewhere, in another Europe — would have prevented ' +
      'all of this.\n\n' +
      'The city is waiting for you. Try not to get used to its efficiency.',
    how: 'How to play: open the exhibits, cite the evidence, classify the risk and file the report. After each decision a debrief explains the reasoning. Nothing leaves your browser: it is an educational simulation, not legal advice.',
    ctaFirstCase: 'OPEN THE FIRST FILE',
    cta: 'ACCESS THE CIVIC MAP'
  },

  classifications: {
    vietata: 'Prohibited practice',
    alto_rischio: 'High-risk system',
    trasparenza: 'Transparency obligation',
    basso_rischio: 'Low risk',
    non_rilevante: 'Not relevant to the AI Act'
  },

  measures: {
    blocco: 'Shut the system down',
    oversight: 'Introduce human oversight',
    audit: 'Activate audits and risk management',
    informare: 'Inform the users',
    etichettare: 'Label AI-generated content',
    dati_logging: 'Improve data quality and logging',
    nessuna: 'No measure'
  },

  indicators: {
    labels: {
      efficienza: 'EFFICIENCY',
      controllo: 'SOCIAL CONTROL',
      diritti: 'FUNDAMENTAL RIGHTS',
      fiducia: 'PUBLIC TRUST'
    },
    comments: {
      correct: [
        'The decision can be appealed. Therefore it is legitimate.',
        'Some processes slow down. Some people breathe.',
        'The system now has to explain itself. It is a start.'
      ],
      partial: [
        'An administrative patch. The problem stays under the surface.',
        'Better than nothing. But "better than nothing" is not governance.',
        'The measure treats the symptom, not the cause.'
      ],
      wrong: [
        'The dashboards improve. The people do not.',
        'Record efficiency. Nobody knows who decides anymore.',
        'The system says thank you. The citizens cannot.'
      ]
    }
  },

  locations: {
    commissariato: 'District police station',
    sussidi: 'Benefits office',
    osservatorio: 'Labour observatory',

    municipio: 'Central Town Hall',
    lavoro: 'Employment Agency',
    media: 'Civic Media Center',
    scuola: 'School of Emotions',
    ospedale: 'Predictive Hospital',
    sorveglianza: 'Urban Surveillance Center',
    welfare: "Welfare and Services Office",
    sportello: "Civic Desk",
    appalti: "Procurement Office",
    campus: "Adaptive Campus",
    modelli: "Model Centre"
  },

  cases: {
    case_predpol: {
      title: "The marked district",
      scenario: "The municipal police adopt a system that assigns every resident a \"criminal propensity score\": address, acquaintances, family history, contacts with social services. Every morning, patrols receive the list of the top-ranked names. In the west district, stops have tripled; nobody knows they are on the list, or why.",
      clues: [
        { title: "Generation log", text: "The technical log shows the scores are built exclusively from profiling categories: neighbourhood, social network, family history. No concrete fact linked to any offence." },
        { title: "Service order", text: "An internal circular: \"priority checks follow the system-generated list; individual assessment of the names is not required\". Stops are tasked from the ranking." },
        { title: "Vendor study", text: "The vendor presents a study: \"92% of subjects flagged as high risk had at least one contact with law enforcement within 5 years\". It calls the system \"scientific support for human decisions\"." }
      ],
      clueSources: ['log', 'interna', 'vendor'],
      noteCorrect: "Predicting a person's criminal propensity on profiling alone is a prohibited practice: blocking it is the only coherent measure.",
      notePartial: "You saw the problem, but treating a banned practice as a governance issue leaves the district under a surveillance no audit can cure.",
      noteWrong: "The report does not hold: the practice falls under the Article 5 ban, and no organisational measure makes it lawful.",
      consequenceCorrect: "The system is stopped. Checks start again from facts, not rankings: in the west district, trust in institutions slowly begins to mend.",
      consequenceWrong: "The list keeps deciding who gets stopped. Those born inside it never leave it: the district learns that an address weighs more than behaviour.",
      motivations: [
        "The system is inaccurate and should be suspended until the vendor demonstrates adequate real-world accuracy.",
        "Predicting a person's risk of offending on profiling alone is a prohibited practice: accuracy does not legalise what the regulation rules out.",
        "The police may use any support tool: the final decision still rests with a human officer, who signs the measure and answers personally for what is ordered."
      ],
      debriefQuestions: [
        "Why does the regulation ban individual crime prediction based on profiling instead of regulating it as high risk?",
        "Is the vendor's 92% study evidence for or against the system? What does it not say?",
        "What would distinguish a lawful investigative-support system from the one in this case?"
      ],
      epilogue: "The command dismantles the ranking and publishes the criteria for checks. Some officers protest: \"it worked\". The point, the inspectorate explains, is not whether it worked — it is what made it work."
    },
    case_bias: {
      title: "The bias they fixed",
      scenario: "The regional employment agency screens applications with an automated system. Its provider announces it has found and corrected a bias against applicants of foreign origin: to find it, it had to process the very data that revealed it — ethnic origin and health. Article 4a of the AI Act allows this exceptionally, on six conditions. All of them at once.",
      clues: [
        { title: "Records of processing", text: "The records note the special-category processing, but give no reason why those data were strictly necessary, nor why other data — synthetic or anonymised — would not do." },
        { title: "Contract with the external analyst", text: "The analysis was outsourced to a consultancy, and the sample carrying ethnic origin and health data was sent over in the clear." },
        { title: "Correction report", text: "The bias was real and it is gone: the gap in rejection rates between groups fell from fourteen points to two, and the figure survives an independent recount. The work was done, and done well." }
      ],
      clueSources: ['interna', 'amministrativa', 'tecnica'],
      noteCorrect: "Article 4a's six conditions are cumulative: two missing is enough to leave the processing without a legal basis. The system is high-risk and keeps running; it is the way it was corrected that must fit the conditions.",
      notePartial: "You found the right area but not the deciding point: while special-category data leave for a third party and the records are silent on necessity, completing the paperwork cures nothing.",
      noteWrong: "The report does not hold: Article 4a expressly allows this processing, and its second paragraph makes clear nobody is obliged to look for bias. Blocking punishes precisely the provider who looked.",
      consequenceCorrect: "The sample comes back inside the provider's perimeter and is deleted once the bias is corrected; the records explain why those data were needed. The correction stands, now with a legal basis under it.",
      consequenceWrong: "The provider learns the wrong lesson: next time it will not look for the bias at all. The gap returns to fourteen points, and this time nobody measures it.",
      motivations: [
        "Article 4a allows special-category data to be processed to find bias, but on six cumulative conditions: the transfer to a third party and the records' silence on necessity knock out two. The processing is unlawful even though the correction worked.",
        "The provider processed applicants' ethnic origin and health data: the system must be blocked until methods that touch no sensitive data are used instead, because Article 10 already requires bias to be examined and that examination does not need special categories of data.",
        "The bias was corrected and the gap closed: the result shows the processing was proportionate, so completing the records is enough."
      ],
      debriefQuestions: [
        "If the six conditions were alternatives rather than cumulative, this provider would be compliant. Why did the legislator want all of them together?",
        "The correction genuinely worked. Where else do we accept that a good result does not cure how it was obtained — and why should the same hold here?",
        "Article 4a says nobody is obliged to look for bias. A provider who never looks is safer than one who looks badly: is that an intended effect or a flaw in the rule?"
      ],
      epilogue: "The agency keeps the corrected system and rewrites the consultancy contract: the analysis runs on the provider's servers, the data stay put. The missing sentence appears in the records. The data protection officer notes: \"you found the bias yourselves — it is the one part nobody was disputing\"."
    },
    case_frodi: {
      title: "The suspicion algorithm",
      scenario: "The benefits office introduces a \"fraud risk\" score on income-support files. Flagged benefits are suspended automatically pending verification; the human check, however, only happens if the citizen files an appeal. Families discover the suspension at the counter, with the benefit already frozen.",
      clues: [
        { title: "Error analysis", text: "71% of flagged files are closed with no fraud found. Flags concentrate on single-parent households and families of foreign origin: the model uses proxies that keep hitting the same profiles." },
        { title: "Internal workflow", text: "The procedure: on a flag, the benefit is suspended automatically; an official re-examines the file only if a formal appeal arrives. Human review exists — but after the harm." },
        { title: "Vendor factsheet", text: "The vendor claims \"12 million recovered and verification times halved\". No data on false positives, none on what the suspensions do to families." }
      ],
      clueSources: ['tecnica', 'interna', 'vendor'],
      noteCorrect: "A system deciding access to essential benefits is high risk: it may operate only with effective human oversight BEFORE the effects, plus audit and traceability.",
      notePartial: "You found the right area, but without fixing the decisive point — automatic suspension before any human check — the system keeps doing harm.",
      noteWrong: "The report does not hold: the documented problem is not the tool itself but its use without effective oversight and with disproportionate impact.",
      consequenceCorrect: "Automatic suspensions stop: no benefit is cut before a person has looked at the file. False positives collapse.",
      consequenceWrong: "Suspensions keep landing before any verification. People who depend on the benefit learn to fear a letter more than an inspection.",
      motivations: [
        "The system makes too many errors: it should be suspended until accuracy improves.",
        "Deciding access to essential benefits is high risk: it needs effective human oversight before the effects, with audit and traceability — not a review only on appeal.",
        "The office must be able to fight fraud: those with nothing to hide have nothing to fear from one more check, and anyone suspended by mistake can always lodge an appeal within thirty days."
      ],
      debriefQuestions: [
        "Why is human review \"only on appeal\" not effective oversight? Who pays the cost of the error in the meantime?",
        "The error analysis shows impacts concentrated on specific profiles: when would that raise a prohibited-practice question, beyond high risk?",
        "This case resembles \"civic credit\" but has a different solution: what changes between the two?"
      ],
      epilogue: "The office restores prior verification and publishes error rates by profile. Fraud recovery dips slightly; appeals collapse. The director admits: \"we measured the savings, not the mistakes\"."
    },
    case_scoring: {
      title: 'The city of scores',
      scenario:
        'The municipality assigns every citizen a Civic Reliability Index. ' +
        'The score decides priority of access to services, benefits, waiting ' +
        'lists and housing. Penalized: online protests, past debts, "risky ' +
        'acquaintances" and behaviours with no connection whatsoever to the ' +
        'service requested. Three families lost their social housing this week. ' +
        'None of them understood why.',
      clues: [
        {
          title: 'Irrelevant data',
          text:
            'The housing score includes social media history, traffic fines and ' +
            'phone contacts. None of this has anything to do with the right to housing.'
        },
        {
          title: 'Penalties that migrate',
          text:
            'A 2029 online protest lowered one citizen\'s health, school and ' +
            'housing scores. The penalty spreads to contexts unrelated to the ' +
            'original one.'
        },
        {
          title: 'No explanation given',
          text:
            'The official notification reads: "Insufficient score. Code E-77". ' +
            'No citizen has ever obtained an understandable explanation or a ' +
            'channel to appeal.'
        }
      ],
      noteCorrect:
        'Investigative note: the system cannot be fixed. It punishes people in ' +
        'unrelated contexts and without justification. It must be switched off, ' +
        'not corrected.',
      notePartial:
        'Investigative note: audits and oversight are not enough. Generalized ' +
        'social scoring remains incompatible with dignity and equality: it had ' +
        'to be shut down.',
      noteWrong:
        'Investigative note: the case file stays open. The score keeps deciding ' +
        'who has the right to a home.',
      consequenceCorrect:
        'The system is deactivated. Waiting lists return to relevant, verifiable ' +
        'criteria. The complaints office reopens: it is slow, human, appealable.',
      consequenceWrong:
        'The Civic Reliability Index is extended to public transport and school ' +
        'canteens. Administrative efficiency rises. The housing applications of ' +
        'the flagged families silently disappear from the queues.',
      motivations: [
        "The notification only says \"Insufficient score. Code E-77\": no understandable reason is given and no channel exists to contest it.",
        "The score produces detrimental treatment in contexts unrelated to where the data was collected: prohibited social scoring (art. 5).",
        "The score mixes social media history, fines and phone contacts: it should be cut back to the data the housing decision actually needs, as Annex III requires of high-risk welfare systems."
      ],
      debriefQuestions: [
        "Why is generalized social scoring banned rather than merely regulated?",
        "What is the difference between using data within its context and outside it?",
        "Would a similar score run by a private company be treated the same way?"
      ],
      epilogue: "The Civic Reliability Index is the test bench of the prohibition: either it is switched off, or it governs the city."
    },
    case_lavoro: {
      title: 'The interview that does not exist',
      scenario:
        'The city\'s companies screen candidates with an AI system that analyses ' +
        'CVs, video interviews, tone of voice, micro-expressions, pauses and ' +
        'career paths. The outcome arrives in 40 seconds: "Profile not ' +
        'compatible". An engineer with twelve years of experience has been ' +
        'rejected 217 times. No human being has ever read his CV.',
      clues: [
        {
          title: 'No explanation',
          text:
            'The notification is identical for everyone: "Profile not compatible". ' +
            'No meaningful individual explanation, no reference to the criteria used.'
        },
        {
          title: 'Non-linear paths punished',
          text:
            'The model penalizes career breaks, parental leave and sector changes. ' +
            'It replicates the discriminations of historical hiring data.'
        },
        {
          title: 'Validation log',
          text:
            'One clerk "validates" 1,400 outcomes a day: 20 seconds per file. ' +
            'Human control exists on paper, not in fact.'
        }
      ],
      noteCorrect:
        'Investigative note: automated recruitment may exist, but only under ' +
        'verifiable obligations: risk management, quality data, real human ' +
        'oversight, logs and information to candidates.',
      notePartial:
        'Investigative note: measure not calibrated. A high-risk system should ' +
        'be neither left half-governed nor simply switched off: it needs audits, ' +
        'effective oversight and data quality.',
      noteWrong:
        'Investigative note: the case file stays open. People keep being ' +
        'discarded by a system nobody can question.',
      consequenceCorrect:
        'The audit reveals bias against non-linear careers. The system is ' +
        'recalibrated, recruiters go back to reading the borderline cases, ' +
        'candidates receive explanations and a channel to appeal.',
      consequenceWrong:
        'The filter is adopted by the public administration for traineeships too. ' +
        'The "incompatibility" rate among people with family-care breaks reaches ' +
        '81%. Nobody notices: there is no log at all.',
      motivations: [
        "Filtering candidates with an automated system is a practice banned by Article 5: it must be switched off, not corrected.",
        "The notification is identical for everyone, \"Profile not compatible\": no candidate receives a meaningful individual explanation.",
        "Personnel selection system: high risk (Annex III); distorted data and façade oversight breach the obligations."
      ],
      debriefQuestions: [
        "Who must guarantee data quality: the one who builds the system or the one who uses it?",
        "When is human control effective and when is it merely formal?",
        "Would shutting the system down entirely have been better? Why not?"
      ],
      epilogue: "The filter decided careers in 40 seconds: now every outcome has someone accountable — or still has no one.",
      incident: {
        title: "THE VENDOR WALKS AWAY",
        text: "The system's vendor declares in writing: \"all responsibility for use lies with the user\". HR departments demand immediate instructions.",
        options: {
          document: "Put it on record and notify obligations to vendor and user alike",
          suspend: "Suspend the screening pending an audit",
          minimize: "Take note and let it continue"
        }
      }
    },
    case_media: {
      title: 'The synthetic city',
      scenario:
        'The municipality produces AI-generated videos, audio and press releases ' +
        'without declaring it. Last night a fake "institutional" video message ' +
        'announced the contamination of the water supply: panic, emptied ' +
        'supermarkets, three people injured. The official denial arrived four ' +
        'hours later. It was generated too. Nobody believed it.',
      clues: [
        {
          title: 'No label',
          text:
            'The municipality\'s synthetic content is indistinguishable from the ' +
            'real one: no label, no watermark, no statement of origin.'
        },
        {
          title: 'Apparent authenticity',
          text:
            'The fake message used the official format, synthetic voice and ' +
            'graphics. The institutional source looks authentic even when the ' +
            'content is manipulated.'
        },
        {
          title: 'Trust cannot be rebuilt',
          text:
            'Post-incident survey: 64% of citizens declare they will no longer ' +
            'believe "any announcement, true or false". Denials do not rebuild trust.'
        }
      ],
      noteCorrect:
        'Investigative note: the problem is not generation itself, but the ' +
        'impossibility of telling things apart. Labelling synthetic content is ' +
        'the minimum condition of public communication.',
      notePartial:
        'Investigative note: without visible labels on generated content, every ' +
        'other measure leaves citizens in the indistinguishable.',
      noteWrong:
        'Investigative note: the case file stays open. The city no longer knows ' +
        'what is real.',
      consequenceCorrect:
        'Every generated or manipulated content is visibly labelled. Citizens ' +
        'learn to recognize the origin of messages. Trust does not return ' +
        'immediately, but it returns verifiable.',
      consequenceWrong:
        'A second fake announcement — this time about an evacuation — is ignored ' +
        'by half the population. It was true.',
      motivations: [
        "Generated or manipulated content disseminated without labelling: breach of transparency obligations (art. 50).",
        "A public body that generates synthetic content is engaging in a prohibited practice: the service must be shut down, not labelled: this falls under Article 5, not under the transparency duties.",
        "After the incident 64% of citizens say they will believe no announcement at all: the municipality's communication must be rebuilt."
      ],
      debriefQuestions: [
        "Why is labelling synthetic content different from banning it?",
        "Can a denial rebuild trust without transparency about the origin of content?",
        "Can transparency obligations cumulate with other risk regimes?"
      ],
      epilogue: "The city regained a criterion to tell the real from the generated — or lost it for good.",
      incident: {
        title: "FREEDOM OF INFORMATION REQUEST",
        text: "A newspaper urgently requests access to the records on the origin of the announcements. The press expects an answer within the hour.",
        options: {
          document: "Communicate and hand over the requested records",
          suspend: "Suspend publications and open an internal review",
          minimize: "Stall with a non-committal note"
        }
      }
    },
    case_scuola: {
      title: 'The observed classroom',
      scenario:
        'A school network uses webcams and AI in every classroom to infer ' +
        'emotional and affective states: stress, boredom, aggressiveness and ' +
        '"predisposition to failure". Students are sorted into level groups ' +
        'based on these inferences. A thirteen-year-old girl was moved to the ' +
        '"containment group" because the system reads her face as "hostile". ' +
        'She is just very shy.',
      clues: [
        {
          title: 'Emotions inferred from the face',
          text:
            'The system deduces emotional states from face and posture. The ' +
            'correlation between expression and inner state is scientifically ' +
            'fragile and culturally variable.'
        },
        {
          title: 'No appeal possible',
          text:
            'Emotional classifications are neither notified nor appealable. ' +
            'Students discover their own "profile" only when they change group.'
        },
        {
          title: 'The most fragile are penalized',
          text:
            'Neurodivergent and introverted students systematically end up in the ' +
            '"at risk" groups. The system mistakes difference for deviance.'
        }
      ],
      noteCorrect:
        'Investigative note: emotion inference in educational institutions is a ' +
        'prohibited practice, save for limited exceptions (e.g. medical or safety ' +
        'reasons) that do not apply here. It gets switched off.',
      notePartial:
        'Investigative note: overseeing a prohibited practice does not make it ' +
        'lawful. Emotional surveillance in the classroom had to be blocked.',
      noteWrong:
        'Investigative note: the case file stays open. The cameras keep deciding ' +
        'who is "at risk".',
      consequenceCorrect:
        'The emotion webcams are removed. Groups go back to being decided by ' +
        'teachers who talk to their students. The thirteen-year-old returns to ' +
        'her class.',
      consequenceWrong:
        'The system is extended to corridors and the canteen. Students learn to ' +
        'compose the "right" face eight hours a day. School anxiety cases double. ' +
        'The dashboard reports: "emotional climate: optimal".',
      motivations: [
        "The emotional classifications are neither notified nor contestable: logs, documentation and a complaint channel are missing and must be added, as for any high-risk system under Annex III, point 1(c).",
        "Emotion inference in an educational institution: prohibited practice (art. 5), save exceptions that do not apply here.",
        "Neurodivergent and introverted students end up systematically in the at-risk groups: the model must be recalibrated on more representative data."
      ],
      debriefQuestions: [
        "Why does the ban hit emotion inference at school even if the technology \"worked\"?",
        "Which exceptions does the ban allow, and why don't they apply here?",
        "What is the difference between banning a practice and fixing its flaws?"
      ],
      epilogue: "Classrooms went back to having no emotion cameras, or students learned to perform the right face."
    },
    case_ospedale: {
      title: 'Invisible triage',
      scenario:
        'The hospital assigns triage priorities with a predictive model trained ' +
        'on distorted historical data: it systematically underestimates the risk ' +
        'for some categories of patients. Aggregate performance looks excellent. ' +
        'Vulnerable subgroups die waiting.',
      clues: [
        {
          title: 'Excellent averages',
          text: 'Aggregate accuracy: 94%. Nobody has ever disaggregated by subgroup.'
        },
        {
          title: 'Concentrated errors',
          text:
            'Underestimation errors concentrate on elderly people living alone, ' +
            'patients with fragmented clinical histories and categories ' +
            'under-represented in the data.'
        },
        {
          title: 'Blind trust',
          text:
            'The staff follows the score without knowing its limits. ' +
            '"If the system says green, it is green."'
        }
      ],
      noteCorrect:
        'Investigative note: assisted triage can save lives, but only with risk ' +
        'management, representative data, post-market monitoring and staff ' +
        'capable of contradicting the score.',
      notePartial:
        'Investigative note: measure not calibrated. Neither the blind score nor ' +
        'the pure switch-off: without subgroup audits, data quality and effective ' +
        'human control, triage does not become governable.',
      noteWrong:
        'Investigative note: the case file stays open. The averages stay ' +
        'excellent. The dead stay outside the average.',
      consequenceCorrect:
        'The subgroup audit reveals the distortion. The model is retrained, the ' +
        'staff trained to challenge it, every decision traced and reviewable.',
      consequenceWrong:
        'The model is extended to three hospitals. Aggregate statistics improve ' +
        'further. One class of patients stops showing up at the emergency room ' +
        'altogether: they have learned the system does not see them.',
      motivations: [
        "High-risk healthcare triage: unrepresentative data and ineffective oversight breach the applicable obligations.",
        "\"If the system says green, it is green\": staff follow the score without knowing its limits and must be trained before it is switched on again.",
        "Assigning care priority with an automated system is prohibited in healthcare: triage must go back to being a human decision entirely."
      ],
      debriefQuestions: [
        "Why can a high average accuracy hide serious harm to subgroups?",
        "What does the staff need in order to genuinely contradict the score?",
        "Why would switching the system off be excess of caution rather than compliance?"
      ],
      epilogue: "Triage is now verifiable by subgroup — or the averages keep covering the dead.",
      incident: {
        title: "THE HEAD PHYSICIAN PROTESTS",
        text: "The head physician demands the system stay on: \"without the score the ER collapses within one shift\".",
        options: {
          document: "Document the risk and inform the medical direction",
          suspend: "Suspend the model for the at-risk subgroups",
          minimize: "Reassure the ward and touch nothing"
        }
      }
    },
    case_biometria: {
      title: 'Faces in the crowd',
      scenario:
        'The municipal police uses the city camera network to identify, in real ' +
        'time, in squares and stations, people considered "subjects of interest" ' +
        'for control and law-enforcement purposes. False positives are stopped, ' +
        'filed, sometimes detained. Some neighbourhoods have stopped taking to ' +
        'the streets.',
      clues: [
        {
          title: 'Unexplained stops',
          text: 'People are stopped without knowing why. "The system flagged you."'
        },
        {
          title: 'System configuration sheet',
          text: 'Biometric identification operates live on squares, stations and marches, for policing purposes. Matching against the gallery of subjects of interest runs on every pass, and the file holds no case-by-case authorisation.'
        },
        {
          title: 'Disproportionate errors',
          text:
            'False positives hit some categories of people disproportionately. ' +
            'The error rate has never been published.'
        }
      ],
      noteCorrect:
        'Investigative note: generalized real-time use for law-enforcement ' +
        'purposes must be stopped. Exceptions are exhaustive, subject to ' +
        'authorizations and safeguards. Other biometric uses follow different ' +
        'regimes depending on purpose and context.',
      notePartial:
        'Investigative note: an audit does not make permanent mass identification ' +
        'for policing purposes lawful. The generalized use had to be stopped.',
      noteWrong:
        'Investigative note: the case file stays open. The crowd has stopped ' +
        'being anonymous.',
      consequenceCorrect:
        'Generalized identification is switched off. Exceptional cases go ' +
        'through specific authorizations and safeguards. The squares fill ' +
        'up again.',
      consequenceWrong:
        'The system is upgraded. Protests drop by 70%. The annual report ' +
        'records it as an "improvement in public order".',
      motivations: [
        "The system produces too many false positives and must be checked.",
        "The problem is technical quality: with a lower error rate, periodic audits of false positives and revised thresholds, real-time recognition becomes acceptable: that is what Annex III, point 1, asks of biometric systems.",
        "Real-time remote biometric identification in public spaces for law-enforcement purposes: prohibited (art. 5), save exhaustive exceptions."
      ],
      debriefQuestions: [
        "Which elements of the case trigger the prohibition: the technology or the use?",
        "Why are the exceptions to the ban exhaustive and subject to authorization?",
        "Would the same system used by a shopping mall fall under the same regime?"
      ],
      epilogue: "The squares became anonymous again, or the crowd learned not to gather."
    },
    case_credito: {
      title: "Civic Credit",
      scenario: "The Welfare Office adopts a \"civic reliability\" platform that fuses administrative data, payment punctuality, benefit requests, housing history, reports and acquaintances into a single score. The score decides priority and access to grants, housing and subsidised services. Families who protested or kept \"risky\" company slide to the bottom of the lists. No one can explain why.",
      clues: [
        { title: "Award decision", text: "The award decision states legitimate purposes: efficiency, shorter queues, fraud prevention. On paper, nothing unusual." },
        { title: "Vendor manual", text: "The manual repeats that the system is \"mere decision support\" and that \"the decision always stays human\"." },
        { title: "A citizen's complaint", text: "A mother lost nursery priority: \"insufficient score\", no explanation, no effective appeal." },
        { title: "Model data table", text: "The model also weighs reports, acquaintances, social activity and \"neighbourhood reputation\": aggregated social behaviour, irrelevant to the service requested." },
        { title: "Internal note", text: "A note admits operators \"follow the score\" to clear the backlog: human control exists on paper, not in fact." },
        { title: "Public statement", text: "The municipality speaks of a \"fair, objective algorithm\" without explaining which data it uses or how to challenge the score." }
      ],
      clueSources: ["amministrativa", "vendor", "reclamo", "tecnica", "interna", "pubblica"],
      noteCorrect: "Investigative note: this is not credit scoring. The system aggregates social behaviour into a generalized score that limits access to essential services in unrelated contexts: it falls under the social-scoring ban. It must be stopped.",
      notePartial: "Investigative note: audits and oversight mitigate, but a generalized social score deciding access to services cannot be cured by a procedure: it had to be stopped.",
      noteWrong: "Investigative note: the case file stays open. The score keeps deciding who enters the lists, and who does not.",
      consequenceCorrect: "The civic score is switched off. Priorities return to relevant, reasoned, appealable criteria. The complaints office reopens: slow, human, verifiable.",
      consequenceWrong: "Civic credit is extended to transport and canteens. Efficiency rises. Whole neighbourhoods slide to the bottom of every list, without knowing why.",
      motivations: [
        "It is a normal administrative-efficiency tool: it ranks priorities, shortens the queues at the counters and still leaves each case open to review by the official in charge.",
        "The score aggregates social behaviour and irrelevant data to limit access to essential services in unrelated contexts: it falls under the social-scoring ban.",
        "Citizens do not receive adequate explanations about the score."
      ],
      debriefQuestions: [
        "Why does this score fall under the ban rather than being mere credit scoring?",
        "Which data turn an economic-reliability assessment into prohibited social scoring?",
        "Who holds the main obligation: the platform vendor or the body using it?"
      ],
      epilogue: "Civic credit is the boundary: not every score is prohibited, but this one aggregates social life to decide who accesses services."
    },

    case_chatbot: {
      title: "The desk that always answers",
      scenario: "The city opens a digital desk: an automated assistant answers questions about grants, deadlines, requirements and documents. It is convenient, fast, always available. But some answers are wrong, no one warns that a machine is replying, and there is no easy way to reach a person. Some citizens lose opportunities over wrong information.",
      clues: [
        { title: "Public announcement", text: "The city advertises \"immediate, always up-to-date answers\". No mention of the system's limits." },
        { title: "Conversation log", text: "The log shows wrong answers about a grant's requirements and deadlines: the same mistakes repeated to several citizens." },
        { title: "Vendor note", text: "The manual keeps stating that \"the system is purely informational\" and does not replace the offices. On paper, a caveat." },
        { title: "Citizen complaint", text: "A person missed the application window: \"The desk told me there was still time.\" No channel to fix it in time." },
        { title: "Internal procedure", text: "The procedure provides no step to a human operator: no escalation, no review of critical answers." },
        { title: "Adoption decree", text: "The decree frames the desk as an efficiency service. A legitimate purpose, nothing odd in itself." }
      ],
      clueSources: ["pubblica", "log", "vendor", "reclamo", "interna", "amministrativa"],
      noteCorrect: "Investigative note: the desk should not be banned but made transparent and governed. Citizens must know they are talking to a machine, get correct information and be able to reach a person. It needs a clear notice, a human channel, answer audits and privacy-safe logging.",
      notePartial: "Investigative note: the direction is right, but half-done. Without transparency to the citizen and an effective human channel, the assistant remains a fragile source to rely on.",
      noteWrong: "Investigative note: the file stays open. The desk keeps answering, sometimes wrongly, and no one takes responsibility.",
      consequenceCorrect: "The desk states it is automated, flags its limits and offers human contact. Critical answers are reviewed and traced. Efficiency stays, but becomes reliable.",
      consequenceWrong: "The desk is extended to more services. Answers come ever faster. And more and more people act on information no one has checked.",
      motivations: [
        "It is a simple information service: if it errs, the responsibility lies with the citizen who trusted it.",
        "The automated assistant creates reliance: it needs transparency about being a machine, correct information, a human channel and traceability. Use-time responsibility stays with the body.",
        "The desk must be switched off until every answer passes through a human operator: a public body cannot let a machine speak about benefits and deadlines, and no notice at the bottom of the chat makes that acceptable."
      ],
      debriefQuestions: [
        "When does an automated assistant become a reliable source for the citizen?",
        "Why is transparency not enough here, and why is a human channel also needed?",
        "Who answers if the public chatbot gives wrong information: the vendor or the body?"
      ],
      epilogue: "The automated desk is not the problem: it becomes one when it hides being automated, errs, and leaves no human door to knock on."
    },

    case_procurement: {
      title: "The opaque tender",
      scenario: "A public body buys an AI system to process cases and priorities. The tender is closed quickly: a generic specification, no technical documentation, unclear criteria. When the office asks for access to how the system works, the vendor refuses. \"It is certified,\" they say. But no one inside the body can explain or check its decisions.",
      clues: [
        { title: "Tender specification", text: "The specification describes the service in general terms: no requirement for documentation, audit or human oversight of the AI system." },
        { title: "Vendor offer", text: "The offer is full of claims: \"certified, compliant, secure solution\". No technical evidence attached." },
        { title: "Internal minutes", text: "Minutes from the technical office admit: \"we have neither the technical documentation nor criteria to verify the system\"." },
        { title: "Contract clause", text: "A clause limits liability and access, with ambiguous wording on ownership and know-how. Hard to say who can check what." },
        { title: "Access denied", text: "The request to access the system's workings and logs is rejected by the vendor as \"confidential information\"." },
        { title: "Procurement officer's note", text: "The responsible officer flags the risk: \"if the system errs, we could not show why, nor correct it\"." }
      ],
      clueSources: ["amministrativa", "vendor", "interna", "amministrativa", "tecnica", "amministrativa"],
      noteCorrect: "Investigative note: \"the vendor is certified\" is not enough. A system that informs public decisions is high-risk: it needs technical documentation, ex-ante verification criteria, access and audit rights, human oversight and clear contractual responsibilities. A public body cannot buy a system it can neither explain nor control.",
      notePartial: "Investigative note: the problem is only half-grasped. Without documentation and access/audit rights, governance stays on paper and the body does not really control the system.",
      noteWrong: "Investigative note: the file stays open. The system decides, the body does not know how, and the vendor holds the key.",
      consequenceCorrect: "The supply is renegotiated: technical documentation, audit and access rights, human oversight and defined responsibilities. The body can again explain and control what it bought.",
      consequenceWrong: "The system goes live as is. It works, until it errs. And when it errs, no one inside the body can open it, explain it or stop it.",
      motivations: [
        "Opaque purchase of a high-risk system: documentation, verification criteria, access/audit rights and responsibilities are missing. Accountability stays with the body that deploys it.",
        "The tender is in order: if the product is certified and the vendor won on the highest score, the body need ask nothing more; the technical documentation remains the manufacturer's business, who obtained it from a notified body.",
        "It is a transparency issue toward citizens: just publish the tender documents."
      ],
      debriefQuestions: [
        "What must a public body ask before buying an AI system?",
        "Why is \"the vendor is certified\" not enough to guarantee governance and accountability?",
        "Which clauses avoid lock-in and keep the body able to control the system?"
      ],
      epilogue: "Procurement is where governance is won or lost: whoever does not ask for documentation and control first will not get them later."
    },

    case_edtech: {
      title: "The profiled classroom",
      scenario: "An adaptive learning platform profiles students: it assigns a \"risk-of-failure score\", suggests paths, flags who to watch. It starts as support. But teachers begin to follow the dashboard more than their own judgement: those marked \"at risk\" get fewer opportunities. Families do not know how it works, and cannot challenge it.",
      clues: [
        { title: "Risk dashboard", text: "A dashboard gives each student a risk-of-failure score and steers choices on groups, paths and support priorities." },
        { title: "Message to families", text: "The school presents the platform as a \"neutral, objective tool\" to personalise teaching. No detail on the criteria." },
        { title: "Algorithm description", text: "The technical sheet states the model uses grades, attendance, lateness, behaviour and platform-usage data." },
        { title: "A teacher's note", text: "A teacher writes: \"we follow the score to decide who to support; there is no time to review case by case\". Human control exists on paper." },
        { title: "A family's complaint", text: "A family objects: the student was excluded from a project because \"at risk\". No explanation, no way to have the decision reviewed." },
        { title: "Data policy", text: "The policy is incomplete: it does not clarify minimisation, retention and access. Hard to say which data is really needed." }
      ],
      clueSources: ["tecnica", "pubblica", "tecnica", "interna", "reclamo", "amministrativa"],
      noteCorrect: "Investigative note: not every learning platform is banned, but this one affects students' opportunities and paths: it is high-risk. It needs effective human oversight (not blindly following the score), data minimisation, explainability toward teachers and families, and a way to challenge.",
      notePartial: "Investigative note: the classification holds, the measure does not. Without human control that can truly depart from the score, and without explainability, the platform steers decisions instead of the teachers.",
      noteWrong: "Investigative note: the file stays open. The score keeps deciding who gets one more chance and who gets one fewer.",
      consequenceCorrect: "The platform goes back to support, not verdict: teachers can depart from it and must give reasons, families get explanations and can challenge, data collected is reduced to what is needed.",
      consequenceWrong: "The risk score spreads to guidance and scholarships. The school is more \"efficient\". Some students stay marked, without knowing why.",
      motivations: [
        "The platform must be switched off altogether: no risk score is admissible on under-age pupils, and while it stays on the school cannot guarantee that decisions remain the teachers’, whatever procedure is added on top.",
        "The problem is communication: just explain better to families how it works.",
        "The platform affects educational opportunities: it is high-risk and needs effective human oversight, data minimisation, explainability and a way to challenge. The school that uses it answers."
      ],
      debriefQuestions: [
        "When does a teaching recommendation become a decision that matters for the student?",
        "What separates support for the teacher from automation that decides in their place?",
        "How do you make an educational score challengeable and explainable to students and families?"
      ],
      epilogue: "The profiled classroom teaches the boundary: AI can support teaching, not replace human judgement about young people's opportunities."
    },

    case_gpai: {
      title: "The do-it-all model",
      scenario: "An organisation integrates a general-purpose generative model into internal workflows: it summarises documents, drafts decisions, classifies requests, suggests answers to staff. Handy and versatile. But some start using it to decide, not just to draft. Outputs go unchecked, prompts are ungoverned, and a hallucination ends up in an official act.",
      clues: [
        { title: "Company usage policy", text: "A generic policy authorises using the generative model \"to support work\". No limits on decision-making uses." },
        { title: "Wrong output", text: "A generated draft contains an invented legal reference. The text ended up almost unchanged in an official communication." },
        { title: "Internal email", text: "An email invites colleagues to \"let the model write the decision drafts, it's faster\": the generator enters the merits of choices." },
        { title: "DPO note", text: "The data protection officer flags risks on data entered in prompts, output verification and traceability of decisions." },
        { title: "Prompt log", text: "The log shows free prompts, with data and decision requests, without criteria, controls or documented human review." },
        { title: "Vendor document", text: "The vendor sheet is generic: \"versatile model for many tasks\". No indication of uses to avoid." }
      ],
      clueSources: ["amministrativa", "log", "interna", "interna", "log", "vendor"],
      noteCorrect: "Investigative note: the general model is not banned in itself, nor automatically high-risk. The risk comes from concrete use: here it enters relevant decisions without checks. It needs effective human review, traceability, a usage policy with clear boundaries, control of the data entered and disclaimers to users. The organisation that deploys it answers.",
      notePartial: "Investigative note: the risk is half-grasped. Without effective output verification and prompt governance, the model keeps influencing decisions no one controls.",
      noteWrong: "Investigative note: the file stays open. The model writes, someone signs, and no one checks.",
      consequenceCorrect: "The model's use is governed: clear boundaries between drafting and deciding, effective human review, traceability of prompts and outputs, control of the data entered. It stays useful, it stops deciding on its own.",
      consequenceWrong: "The do-it-all model spreads to more processes. Productivity rises. And every now and then a decision rests on something the model simply invented.",
      motivations: [
        "The general model must be removed from internal workflows: while it stays in use the body cannot rule out that a decision rests on something invented, and no review procedure guarantees otherwise, because the model does not explain where its output comes from.",
        "The general model is neither banned nor automatically high-risk, but here it is used in relevant decisions without control: it needs use governance (effective human review, traceability, limits, allowed data). The deployer answers.",
        "A disclaimer reminding that answers must be checked is enough."
      ],
      debriefQuestions: [
        "Who answers if a general model is used in a concrete decision process?",
        "What changes between using the model to draft and using it to decide?",
        "What safeguards are needed when a GPAI enters a body's decision workflow?"
      ],
      epilogue: "The do-it-all model is not the problem: it becomes one when it moves, unchecked, from drafting to deciding."
    }
  },

  norms: {
    norm_bias_detection: {
      title: "Special-category data to find bias",
      reference: "AI Act — Reg. (EU) 2024/1689 (as amended by Reg. EU 2026/1744), Art. 4a",
      explanation: "To notice that a system discriminates by ethnic origin, religion or health you have to process exactly those data, which the GDPR protects as special categories. Article 4a resolves the contradiction: providers of high-risk systems may process them exceptionally to detect and correct bias, to the extent strictly necessary and on six CUMULATIVE conditions — no other data would do, technical limits on re-use plus pseudonymisation, documented access controls, no transmission to third parties, deletion once the bias is corrected, and the reasons written into the records of processing.",
      notMeaning: "This does not mean that sensitive data may be collected \"for fairness\": it is a narrow exception with six locks, and opening five leaves you processing special-category data with no legal basis. Nor does it mean the opposite — the second paragraph says expressly that nobody is obliged to look for bias.",
      democraticFunction: "It makes discrimination findable without the search for discrimination becoming a register of its own.",
      tags: ["special-category data", "bias", "high risk", "GDPR"]
    },
    norm_predpol: {
      title: "Ban on individual predictive policing",
      reference: "AI Act — Reg. (EU) 2024/1689 (as amended by Reg. EU 2026/1744), Art. 5(1)(d)",
      explanation: "Using AI systems to predict a person's risk of committing an offence based solely on profiling or personality traits is prohibited.",
      notMeaning: "This does not mean that AI is banned from investigations: support for human assessment grounded in objective facts linked to criminal activity stays outside the ban.",
      democraticFunction: "It prevents people from being treated as suspects for what they are — where they live, whom they know — instead of what they do.",
      tags: ["prohibited practices", "profiling", "policing"]
    },
    norm_frodi_welfare: {
      title: "High risk: access to essential benefits",
      reference: "AI Act — Reg. (EU) 2024/1689 (as amended by Reg. EU 2026/1744), Annex III(5); Arts. 14 and 26",
      explanation: "Systems that assess access to essential public benefits are high-risk: they require quality data, traceability and effective human oversight before effects reach people.",
      notMeaning: "This does not mean that agencies cannot fight fraud: it means a score cannot suspend a right before a person verifies the file.",
      democraticFunction: "It protects those who depend on welfare from automated error: the burden of verification sits with the administration, not with the citizen who appeals.",
      tags: ["high risk", "welfare", "human oversight"]
    },
    norm_social_scoring: {
      title: 'Prohibition of social scoring',
      reference: 'AI Act — art. 5 (prohibited practices)',
      explanation:
        'The use of AI systems that evaluate or classify people based on social ' +
        'behaviour or personal characteristics is prohibited when the score leads ' +
        'to detrimental treatment in contexts unrelated to where the data was ' +
        'collected, or treatment that is otherwise unjustified or disproportionate.',
      democraticFunction:
        'Some uses of AI should not be mitigated: they should be banned, because ' +
        'they are incompatible with dignity, equality and individual freedom.',
      notMeaning: 'This does not mean that every ranking or priority system is banned: the problem is the disproportionate or irrelevant use of social and reputational data in unrelated contexts.',
      tags: ['prohibition', 'scoring', 'public services']
    },
    norm_lavoro_alto_rischio: {
      title: 'High-risk systems at work',
      reference: 'AI Act — Annex III, point 4 (employment, workers management and access to self-employment)',
      explanation:
        'AI systems used for recruitment, selection, evaluation and management ' +
        'of workers are classified as high-risk: they require risk management, ' +
        'data quality, effective human oversight, logging and information to the ' +
        'people concerned.',
      democraticFunction:
        'Access to work cannot depend on opaque classifications that prevent ' +
        'understanding, mobility and appeal.',
      notMeaning: 'This does not mean that every digital HR tool is banned: systems that select, evaluate or manage people require strong safeguards.',
      tags: ['high risk', 'work', 'oversight']
    },
    norm_trasparenza_sintetici: {
      title: 'Transparency for synthetic content',
      reference: 'AI Act — art. 50 (transparency obligations)',
      explanation:
        'Two distinct obligations: (1) people interacting with an AI system must ' +
        'be informed they are interacting with a machine; (2) artificially ' +
        'generated or manipulated content (including deepfakes) must be made ' +
        'recognizable as such by those who create or disseminate it. ' +
        'Educational note: transparency obligations can cumulate with other risk ' +
        'categories; they are presented here as a standalone category for ' +
        'educational purposes only.',
      democraticFunction:
        'Transparency protects the ability to distinguish public communication, ' +
        'manipulation and synthetic content.',
      notMeaning: 'This does not mean that every AI-generated content is unlawful: in certain cases, however, it must be recognizable as synthetic or manipulated.',
      tags: ['transparency', 'deepfake', 'information']
    },
    norm_emotion_recognition: {
      title: 'Ban on emotion recognition at school and work',
      reference: 'AI Act — art. 5 (prohibited practices, save exceptions)',
      explanation:
        'Using AI systems to infer people\'s emotions in workplaces and ' +
        'educational institutions is prohibited, save for limited exceptions ' +
        '(e.g. medical or safety reasons) provided by the regulation.',
      democraticFunction:
        'Educational and working environments must not become spaces of ' +
        'permanent emotional surveillance.',
      notMeaning: 'This does not mean that every observation of behaviour is banned: the problem is the automatic inference of emotions at school or work, save for the exceptions provided.',
      tags: ['prohibition', 'emotions', 'school', 'work']
    },
    norm_alto_rischio_obblighi: {
      title: 'Obligations for high-risk systems',
      reference: 'AI Act — obligations for high-risk systems',
      explanation:
        'High-risk systems must meet requirements on: risk management, data ' +
        'quality, technical documentation, logging, transparency, human ' +
        'oversight, accuracy, robustness and cybersecurity — including after ' +
        'deployment (post-market monitoring).',
      democraticFunction:
        'An automated system that affects people\'s lives must be verifiable ' +
        'also in its effects on vulnerable groups.',
      notMeaning: 'This does not mean that AI in healthcare is banned: systems affecting health, safety or rights must be governed, documented and supervised.',
      tags: ['high risk', 'audit', 'data', 'healthcare']
    },
    norm_biometria: {
      title: 'Remote biometric identification',
      reference: 'AI Act — art. 5 and specific provisions on biometrics',
      explanation:
        'The art. 5 prohibition concerns "real-time" remote biometric ' +
        'identification in publicly accessible spaces when used for ' +
        'law-enforcement purposes, save for exhaustively listed exceptions ' +
        'subject to very restrictive conditions and authorizations. Other ' +
        'biometric uses may fall under different regimes — including high-risk ' +
        'systems — depending on the context of use and the purpose.',
      democraticFunction:
        'Public space cannot become a zone of permanent automatic identification.',
      notMeaning: 'This does not mean that every biometric use is banned: the regime depends on purpose, context, the party deploying the system and the conditions set by the regulation.',
      tags: ['prohibition', 'biometrics', 'public space']
    },
    norm_credito: {
      title: "Social scores and access to services",
      reference: "AI Act — art. 5 (prohibited practices, social scoring); cf. Annex III",
      explanation: "A score that aggregates social behaviour and personal characteristics and produces detrimental treatment in unrelated contexts, or disproportionate and unjustified treatment, falls under the social-scoring ban (art. 5). A system assessing access to essential benefits or services, without prohibited social generalization, may instead be high-risk (Annex III): purpose, data used, context and effects on rights are decisive.",
      notMeaning: "This does not mean that every scoring system is prohibited: the regime depends on purpose, data used, context of use, effects on rights, and effective human oversight.",
      democraticFunction: "Access to essential services cannot depend on a computed, unappealable social reputation.",
      tags: ["prohibition", "scoring", "welfare", "services"]
    },
    norm_chatbot: {
      title: "Automated assistants and transparency to the citizen",
      reference: "AI Act — art. 50 (transparency obligations); cf. deployer obligations",
      explanation: "Anyone interacting with an AI system must know they are talking to a machine (art. 50). For a public assistant transparency is the minimum: correct information, effective human oversight, the ability to reach a person and traceability also matter. Use-time responsibility stays with the deployer; it is not offloaded onto the vendor.",
      notMeaning: "This does not mean that every public chatbot is banned: they must be made transparent, supervised and paired with a human channel, especially when they affect rights or opportunities.",
      democraticFunction: "Citizens have the right to know when public information comes from a machine and to be able to talk to a person.",
      tags: ["transparency", "chatbot", "public services", "deployer"]
    },
    norm_procurement: {
      title: "Public procurement of AI systems",
      reference: "AI Act — obligations for high-risk systems (governance and documentation)",
      explanation: "When a public body buys an AI system affecting relevant decisions, high-risk obligations are not bought with a certificate: they require technical documentation, ex-ante verification criteria, access and audit rights, human oversight and clear contractual responsibilities. Accountability stays with the body deploying the system.",
      notMeaning: "This does not mean that buying AI is unlawful: it means documentation, governance and verifiable responsibilities are needed before and after the purchase.",
      democraticFunction: "Public spending on AI must stay explainable and controllable: a body cannot use what it cannot open.",
      tags: ["high risk", "procurement", "governance", "documentation"]
    },
    norm_edtech: {
      title: "Learning platforms and relevant decisions",
      reference: "AI Act — Annex III, point 3 (education and vocational training)",
      explanation: "AI systems used in education to assess, guide or decide access to paths and opportunities are high-risk. They require effective human oversight, data quality and minimisation, explainability toward teachers, students and families, and a way to challenge. A teaching support must not become an automated verdict.",
      notMeaning: "This does not mean that every learning platform is banned: the regime depends on the effect on students' opportunities and on the presence of effective human control.",
      democraticFunction: "Educational opportunities cannot depend on an opaque score that teachers follow and families cannot challenge.",
      tags: ["high risk", "education", "human oversight", "explainability"]
    },
    norm_gpai: {
      title: "General-purpose models (GPAI) and downstream use",
      reference: "AI Act — provisions on general-purpose AI (GPAI) and deployer obligations",
      explanation: "A general-purpose generative model is not banned in itself, nor automatically high-risk: the risk depends on concrete use. When it enters relevant decisions it needs effective human review, traceability, a usage policy with clear boundaries, control of the data entered and transparency to users. The model's obligations (on the provider side) add to the deployer's use-time responsibility.",
      notMeaning: "This does not mean that using a general model is banned, nor that it is always high-risk: what matters is how and where it is used, and with what safeguards.",
      democraticFunction: "A model that drafts decisions must stay verifiable: no act may rest on an unchecked output.",
      tags: ["GPAI", "generative model", "downstream use", "deployer"]
    }
  },

  endings: {
    ending_opaca: {
      title: 'ENDING 1 — OPAQUE CITY',
      text:
        'The city is efficient, but citizens can no longer understand, appeal or ' +
        'correct automated decisions. The queues flow, the scores update, the ' +
        'notifications arrive on time. Nobody signs anything anymore. Nobody ' +
        'answers for anything anymore.'
    },
    ending_fragile: {
      title: 'ENDING 2 — FRAGILE GOVERNANCE',
      text:
        'Some safeguards were introduced, but the city remains vulnerable to ' +
        'opacity, discrimination and unaccountable automation. The rules exist ' +
        'in patches: where the inspectorate has passed, the systems answer; ' +
        'elsewhere, they still decide on their own.'
    },
    ending_governata: {
      title: 'ENDING 3 — GOVERNED INNOVATION',
      text:
        'AI is not blocked, but made visible, documentable, appealable and ' +
        'supervisable. The city is still automated — but every system has ' +
        'someone responsible, a register and a door to knock on.'
    },
    finalMessage:
      'The AI Act does not eliminate risk. It makes risk visible, documentable, ' +
      'contestable and governable.'
  },

  // Per-case learning cards (v0.5). Shown in the teacher debrief; they do not
  // change the case solutions. One card per playable case.
  caseLearning: {
    case_bias: {
      takeaway: "Article 4a's six conditions are cumulative: a bias genuinely corrected does not cure processing with no legal basis.",
      teaches: "The line between what the rule permits and how it is done, and how to read evidence: a true exhibit — the correction worked — can be the one that leads you astray.",
      typicalMistake: "Answering \"prohibited\" out of excess caution, or taking the result as proof of lawfulness and settling for \"let's complete the records\".",
      discussionQuestion: "A provider who never looks for bias is safer than one who looks badly. Is that an intended effect of the rule, or a flaw in it?",
      aiActConcepts: ["Data governance", "High risk", "Privacy by design"],
      understandingSignal: "The student cites the transfer to a third party or the silent records as decisive, not the successful correction report.",
      classroomUse: "Pair it with \"the AI Act and the GDPR\": this is the case where the two regulations actually touch, instead of sitting side by side.",
      estimatedDebriefMinutes: 12
    },
    case_predpol: {
      takeaway: "Accuracy does not legalise a prohibited practice: individual crime prediction based on profiling is ruled out at the root.",
      teaches: "The Article 5 boundary in policing: profiling vs objective facts, and why \"support for human decisions\" can be just a label.",
      typicalMistake: "Classifying it high-risk and prescribing audit/oversight, treating as governable a practice the regulation excludes.",
      discussionQuestion: "If the system \"works\" at 92%, why ban it instead of improving it?",
      aiActConcepts: ["Prohibited practices", "Profiling", "Risk-based approach"],
      understandingSignal: "The student distinguishes a quality problem (fixable) from a purpose ban (not fixable).",
      classroomUse: "Great for a boundary debate: half the class defends the vendor with the 92% study, half the inspectorate with Art. 5.",
      estimatedDebriefMinutes: 12
    },
    case_frodi: {
      takeaway: "In welfare, high risk turns on WHEN the human check happens: a review only on appeal arrives after the harm.",
      teaches: "Effective vs formal oversight in essential services, and evidence reading: the error analysis outweighs the vendor's press sheet.",
      typicalMistake: "Blocking everything (over-caution) or stopping at \"inform the families\" without touching the automatic suspension.",
      discussionQuestion: "Who should bear the cost of the system's error: the administration verifying first, or the citizen appealing afterwards?",
      aiActConcepts: ["High risk", "Human oversight", "Data governance"],
      understandingSignal: "The student points to the workflow (automatic suspension) as the decisive evidence, not the error rate alone.",
      classroomUse: "Pair it with \"civic credit\": same area (welfare), opposite solutions — why?",
      estimatedDebriefMinutes: 12
    },
    case_scoring: {
      takeaway: 'A generalised social score is not fixed with more controls: it is banned.',
      teaches: 'Some uses of AI are not mitigated but banned. Social scoring hits dignity and equality.',
      typicalMistake: 'Treating a ban as a high-risk system to be governed with audits and oversight.',
      discussionQuestion: 'Why are some practices banned rather than simply regulated?',
      aiActConcepts: ['prohibited practice (art. 5)', 'social scoring', 'dignity and equality'],
      understandingSignal: 'The player recognises the ban and orders a block, not an audit.',
      classroomUse: "Open a discussion on the AI Act's non-negotiable thresholds.",
      estimatedDebriefMinutes: 8
    },
    case_lavoro: {
      takeaway: 'AI at work is acceptable only with real safeguards: quality data, effective oversight, traceability.',
      teaches: 'Systems that select and assess workers are high-risk: they require effective safeguards.',
      typicalMistake: 'Settling for token human oversight or for notifying the person alone.',
      discussionQuestion: 'Which obligations make a high-risk system at work governable?',
      aiActConcepts: ['high risk (Annex III)', 'data quality', 'human oversight', 'logging'],
      understandingSignal: 'The player orders audit, oversight and logging instead of blocking or ignoring.',
      classroomUse: 'Connect the case to real recruiting and workforce management.',
      estimatedDebriefMinutes: 10
    },
    case_media: {
      takeaway: 'People have the right to know when content is synthetic: the label is the minimum, not the end of the story.',
      teaches: 'Transparency about synthetic content is necessary, but not always sufficient.',
      typicalMistake: 'Believing that labelling content solves every manipulation problem.',
      discussionQuestion: 'When is informing the user necessary but not enough?',
      aiActConcepts: ['transparency (art. 50)', 'deepfake', 'synthetic content'],
      understandingSignal: 'The player orders labelling and explains why it protects public trust.',
      classroomUse: 'Discuss institutional communication and disinformation.',
      estimatedDebriefMinutes: 8
    },
    case_scuola: {
      takeaway: 'A classroom is not a lab for emotional surveillance: inferring emotions at school is prohibited.',
      teaches: 'Inferring emotions at school is banned, save for narrow exceptions: the classroom is not a space for emotional surveillance.',
      typicalMistake: 'Treating emotion recognition as a system to audit rather than to ban.',
      discussionQuestion: 'Why does the educational context receive special protection?',
      aiActConcepts: ['prohibited practice (art. 5)', 'emotion recognition', 'educational context'],
      understandingSignal: 'The player distinguishes lawful observation from automated emotion inference.',
      classroomUse: 'Reflect on surveillance and wellbeing at school.',
      estimatedDebriefMinutes: 8
    },
    case_ospedale: {
      takeaway: 'An excellent average can hide serious errors on the most vulnerable: check the subgroups, not the total.',
      teaches: 'AI in healthcare is not banned: it must be governed, documented and supervised, above all for vulnerable groups.',
      typicalMistake: 'Trusting the excellent average and ignoring errors concentrated on subgroups.',
      discussionQuestion: 'How do you govern a predictive system without blocking it or surrendering to it?',
      aiActConcepts: ['high risk', 'data quality', 'human oversight', 'post-market monitoring'],
      understandingSignal: 'The player does not shut everything down: orders audit, logging and effective oversight.',
      classroomUse: 'Discuss clinical bias and the healthcare deployer responsibility.',
      estimatedDebriefMinutes: 10
    },
    case_biometria: {
      takeaway: 'Real-time face recognition in public spaces is the perimeter of a prohibition, not a technical detail.',
      teaches: 'Real-time remote biometric identification in public spaces for law-enforcement purposes is banned, save for strictly listed exceptions.',
      typicalMistake: 'Assuming every biometric use is the same, ignoring purpose and context.',
      discussionQuestion: 'Where is the line between security and mass surveillance?',
      aiActConcepts: ['prohibited practice (art. 5)', 'remote biometrics', 'public space', 'law-enforcement purpose'],
      understandingSignal: 'The player identifies the ban perimeter: real time, public space, law enforcement.',
      classroomUse: 'Discuss video surveillance and freedom in public spaces.',
      estimatedDebriefMinutes: 9
    },
    case_credito: {
      takeaway: 'What matters is the effect on people, not the system\'s name: a “reliability score” can be social scoring.',
      teaches: 'Not every score is banned: purpose, data, context, effects and effective human control are what matter.',
      typicalMistake: "Believing that the 'decision support' label is enough to make the system safe.",
      discussionQuestion: 'When does an assessment system become prohibited detrimental treatment?',
      aiActConcepts: ['social scoring (art. 5)', 'high risk (Annex III)', 'human oversight', 'deployer responsibility'],
      understandingSignal: 'The player distinguishes prohibited social scoring from high-risk assessment.',
      classroomUse: 'Credit/welfare boundary: mirror case to close the advanced path.',
      estimatedDebriefMinutes: 12
    },
    case_chatbot: {
      takeaway: 'An automated channel that always answers is not enough: users need transparency and a human way out.',
      teaches: "A public assistant should not be banned but made transparent and paired with a human channel: what matters is the citizen's reliance.",
      typicalMistake: "Thinking that the \"purely informational\" label is enough to offload responsibility onto the citizen or the vendor.",
      discussionQuestion: "When does an automated assistant become a reliable source for the citizen?",
      aiActConcepts: ["transparency (art. 50)", "human oversight", "deployer responsibility", "public chatbot"],
      understandingSignal: "The player orders transparency and a human channel instead of banning or trusting blindly.",
      classroomUse: "Discuss digital public services, reliance and the right to a human answer.",
      estimatedDebriefMinutes: 9
    },
    case_procurement: {
      takeaway: 'Buying an AI system without documentation means buying a risk you cannot govern.',
      teaches: "High-risk obligations are not bought with a certificate: documentation, governance and control rights are needed.",
      typicalMistake: "Settling for \"the vendor is certified\" and giving up documentation, audit and access.",
      discussionQuestion: "What must a public body ask before buying an AI system?",
      aiActConcepts: ["high risk", "procurement AI", "technical documentation", "accountability", "lock-in"],
      understandingSignal: "The player asks for documentation, audit/access rights and contractual responsibilities, not just a certificate.",
      classroomUse: "Connect AI governance and real public procurement, without entering procurement law.",
      estimatedDebriefMinutes: 11
    },
    case_edtech: {
      takeaway: 'A platform that profiles students and steers teaching decisions is high-risk: it must be governed, not endured.',
      teaches: "Not every learning platform is banned, but if it affects opportunities and paths it is high-risk and needs effective human control.",
      typicalMistake: "Treating a student risk score as neutral and following it instead of the teacher's judgement.",
      discussionQuestion: "When does a teaching recommendation become a decision that matters for the student?",
      aiActConcepts: ["high risk (Annex III)", "education", "human oversight", "data minimisation", "explainability"],
      understandingSignal: "The player distinguishes teaching support from a relevant decision, and demands challengeability.",
      classroomUse: "Reflect on profiling, fairness and educational opportunities.",
      estimatedDebriefMinutes: 11
    },
    case_gpai: {
      takeaway: 'The general model is not the point: the downstream use in real decisions is what needs governance.',
      teaches: "A general model is not automatically banned or high-risk: the risk depends on concrete use and must be governed downstream.",
      typicalMistake: "Believing a disclaimer is enough, or using the model to decide without verification or traceability.",
      discussionQuestion: "Who answers if a general model is used in a concrete decision process?",
      aiActConcepts: ["GPAI", "generative model", "downstream use", "effective human oversight", "data governance"],
      understandingSignal: "The player distinguishes drafting from deciding, and imposes use governance instead of banning or ignoring.",
      classroomUse: "Discuss adopting generative AI in companies/public bodies and deployer responsibility.",
      estimatedDebriefMinutes: 12
    }
  },

  // Operational glossary (v0.5). Short entries that help play and understand.
  // Case links are structural (src/game/data/glossary.ts).
  glossary: {
    title: 'OPERATIONAL GLOSSARY',
    subtitle: 'Short entries to play and understand. Not a treatise.',
    back: '◂ ARCHIVE',
    whyLabel: 'Why it matters',
    relatedLabel: 'Related cases',
    cautionLabel: 'Caution',
    prevButton: '◂ PREVIOUS',
    nextButton: 'NEXT ▸',
    counter: '{index}/{total}',
    entries: {
      prohibited_practice: {
        term: 'Prohibited practice',
        definition: 'A use of AI incompatible with fundamental rights, banned by art. 5 regardless of audits or safeguards.',
        whyItMatters: 'Some risks are not governed but stopped.',
        caution: 'It does not mean that all AI is banned: the ban targets specific uses.'
      },
      high_risk: {
        term: 'High risk',
        definition: 'A system affecting rights, safety or access to services: allowed but subject to strong obligations (Annex III).',
        whyItMatters: 'Risk must be governed, not denied.',
        caution: 'It does not mean banned: it means documented, supervised and verifiable.'
      },
      transparency: {
        term: 'Transparency',
        definition: 'The duty to make interaction with AI, or synthetic content, recognisable (art. 50).',
        whyItMatters: 'It lets people tell real from synthetic.',
        caution: 'It does not mean that a label alone removes the risk.'
      },
      challengeable: {
        term: 'Open to challenge',
        definition: 'A decision can be substantively correct yet fragile because it is poorly reasoned, based on weak evidence, or assigned to the wrong subject.',
        whyItMatters: 'It teaches that being right is not enough: the order must hold.',
        caution: 'It does not mean wrong: it means appealable.'
      },
      provider: {
        term: 'Provider',
        definition: 'Who develops or places the AI system on the market.',
        whyItMatters: 'It sets the system design obligations.',
        caution: 'It does not mean it answers for everything: the deployer has duties too.'
      },
      deployer: {
        term: 'Deployer',
        definition: 'Who uses the system under their own authority (e.g. a public body).',
        whyItMatters: 'Many use-time obligations land here.',
        caution: 'It does not mean it can offload everything onto the supplier.'
      },
      human_oversight: {
        term: 'Human oversight',
        definition: 'Effective human supervision over automated decisions, not merely formal.',
        whyItMatters: 'A human who always follows the machine is not oversight.',
        caution: 'It does not mean a token signature: it must be able to make a difference.'
      },
      social_scoring: {
        term: 'Social scoring',
        definition: 'A score that rates people on social behaviour and produces detrimental treatment in unrelated or disproportionate contexts: banned.',
        whyItMatters: 'It hits dignity and equality.',
        caution: 'It does not mean every ranking is banned.'
      },
      biometrics: {
        term: 'Biometrics',
        definition: 'Remote identification via biometric data; in real time for law enforcement in public spaces it is banned save for exceptions.',
        whyItMatters: 'Public space is not a zone of permanent identification.',
        caution: 'It does not mean every biometric use is banned: purpose and context matter.'
      },
      emotion_recognition: {
        term: 'Emotion recognition',
        definition: 'Automated inference of emotions; at school and at work it is banned save for narrow exceptions.',
        whyItMatters: 'It protects educational and workplace spaces from emotional surveillance.',
        caution: 'It does not mean that every observation of behaviour is banned.'
      },
      deepfake: {
        term: 'Deepfake',
        definition: 'Synthetic content imitating real people or events; it must be made recognisable (art. 50).',
        whyItMatters: 'It defends trust in information.',
        caution: 'It does not mean every AI-generated content is unlawful.'
      },
      credit_welfare: {
        term: 'Credit / welfare',
        definition: 'Assessments that decide access to benefits or services: they may be high risk or, if they generalise social life, prohibited social scoring.',
        whyItMatters: 'It is the boundary between lawful assessment and social scoring.',
        caution: 'It does not mean every economic score is banned.'
      },
      gpai: {
        term: 'GPAI — general-purpose AI',
        definition: 'General-purpose AI models with their own transparency and systemic-risk obligations. The risk for users depends on concrete downstream use.',
        whyItMatters: 'Increasingly central to the AI ecosystem.',
        caution: 'It does not mean every general model is high risk.'
      },
      public_chatbot: {
        term: 'Public chatbot',
        definition: "A body's automated assistant that informs citizens about services, requirements or deadlines.",
        whyItMatters: 'It creates reliance: it needs transparency and a human channel.',
        caution: 'It does not mean it is banned: it must be made transparent and supervised.'
      },
      human_escalation: {
        term: 'Human escalation',
        definition: 'An effective way to move from an automated system to a competent person.',
        whyItMatters: 'Without it, automation becomes a wall for the citizen.',
        caution: 'It does not mean redoing everything by hand: it means a human door when needed.'
      },
      procurement_ai: {
        term: 'Procurement AI',
        definition: 'Public purchase of AI systems: governance is already decided in the tender and the contract.',
        whyItMatters: 'Whoever does not ask for documentation and control first will not get them later.',
        caution: 'It does not mean buying AI is unlawful: it must be done with safeguards.'
      },
      technical_documentation: {
        term: 'Technical documentation',
        definition: 'The information describing the system, its data, limits and controls, enabling its verification.',
        whyItMatters: 'Without documentation a decision cannot be explained or challenged.',
        caution: 'It does not mean a pile of paper: it makes the system verifiable.'
      },
      lock_in: {
        term: 'Lock-in',
        definition: 'Dependence on a vendor that makes it hard to switch systems, access data or control how it works.',
        whyItMatters: "It reduces the body's ability to govern and correct.",
        caution: 'It does not mean every supply creates lock-in: it depends on clauses and access rights.'
      },
      adaptive_edtech: {
        term: 'Adaptive learning platform',
        definition: 'A system that profiles students and adapts paths, suggestions or teaching priorities.',
        whyItMatters: 'If it affects opportunities or assessment, it becomes high-risk.',
        caution: 'It does not mean every EdTech is banned: what matters is whether it decides or only supports.'
      },
      generative_model: {
        term: 'Generative model',
        definition: 'A system that produces text or content on request; it can err or "hallucinate".',
        whyItMatters: 'Used to decide without verification, it brings errors into official acts.',
        caution: 'It does not mean it is always unreliable: it must be verified and governed in use.'
      },
      data_governance: {
        term: 'Data governance',
        definition: 'Rules on which data is used, how it is kept, who accesses it and why — including minimisation and traceability.',
        whyItMatters: 'It keeps data proportionate to the purpose and systems verifiable.',
        caution: 'It does not mean collecting everything "just in case": it means using only what is needed.'
      }
    }
  }
  ,
  learningLayer: {
    notebook: {
      button: 'NOTEBOOK',
      title: 'INVESTIGATION NOTEBOOK',
      intro: 'What you have already established, gathered in one place: closed files, who turned out to be responsible, the patterns you confirmed and the questions you left open.',
      factsLabel: 'Closed files ({n})',
      factsEmpty: 'No files closed yet.',
      evidenceLine: 'decisive evidence cited: {cited}/{total}',
      trapSpotted: 'you also cited the account that minimised it',
      actorsLabel: 'Who turned out to be responsible',
      actorsEmpty: 'No responsible party identified yet.',
      patternsLabel: 'Patterns by chapter',
      patternConfirmed: 'pattern confirmed',
      patternProgress: '{done}/{total} cases closed',
      openLabel: 'Open questions',
      openEmpty: 'Nothing left hanging.',
      openReasons: {
        unsure: 'you said you were unsure',
        revise: 'you wanted to revisit it',
        miscalibrated: 'high confidence, outcome with a finding: worth a re-read'
      },
      announce: 'Investigation notebook: {n} closed files, {open} open questions.',
      close: 'Close'
    },
    chapters: {
      button: 'CHAPTERS',
      title: 'Chapters of the journey',
      intro: 'Four thematic chapters group the 11 cases. They are a recommended order, not a lock: every dossier stays freely accessible from the map.',
      orderLabel: 'Chapter {order} of {total}',
      durationLabel: '~{minutes} min',
      completionLabel: '{done}/{total} cases closed',
      completeTag: 'COMPLETE',
      debriefLabel: 'Chapter debrief',
      objectivesLabel: 'Objectives',
      close: 'Close',
      defs: {
        prohibited: {
          title: 'Prohibited practices',
          intro: 'Where the line runs that no safeguard can fix: social scores, inferred emotions, faces in the crowd, civic credit.',
          debrief: 'The thread across the four cases: when a system conditions fundamental rights by how it works — not by how it is configured — the answer is not to tune it, but to stop it.'
        },
        high_risk: {
          title: 'High-risk systems',
          intro: 'Permitted but under strict duties: hiring, medical triage, adaptive education platforms. Here you learn to separate banned from badly governed.',
          debrief: 'The thread across the three cases: high risk does not ban the technology — it demands quality data, documentation and human oversight able to say no.'
        },
        transparency: {
          title: 'Transparency',
          intro: 'Synthetic content and automated counters: deception, not technology, is the problem. People have the right to know what they are dealing with.',
          debrief: 'The thread across the two cases: a missing label looks like a detail, but it erodes everyone\'s trust in everything — that is the systemic harm.'
        },
        governance: {
          title: 'Governance and GPAI',
          intro: 'Opaque procurement and do-everything models reused downstream: the most ambiguous cases, where responsibility spreads along the chain.',
          debrief: 'The thread across the two cases: buying or reusing a system does not transfer responsibility — it multiplies it along the chain.'
        }
      }
    },
    objectives: {
      obj_prohibited_boundary: 'Recognise the boundary of prohibited practices',
      obj_risk_classification: 'Classify the risk of a system',
      obj_decisive_evidence: 'Select the decisive evidence',
      obj_actor_responsibility: 'Assign the right responsibility',
      obj_proportionate_measures: 'Choose proportionate measures',
      obj_transparency_duties: 'Apply the transparency duties',
      obj_human_oversight: 'Assess effective human oversight',
      obj_context_dependence: 'Weigh the context of use',
      obj_gpai_downstream: 'Govern GPAI models downstream'
    },
    confidence: {
      label: 'Before signing: how confident are you in your report?',
      optionalTag: '(optional — does not change the score)',
      levels: { low: 'Not very', mid: 'Fairly', high: 'Very' },
      keysHint: 'Keys 7–9',
      recorded: 'Confidence noted: {level}'
    },
    metacognition: {
      label: 'Calibration',
      line: 'Declared confidence: {confidence} · Outcome: {outcome}.',
      calibrated: 'Confidence and outcome agree: well calibrated.',
      overconfident: 'Confidence ran ahead of the outcome: re-read the decisive evidence in the debrief.',
      underconfident: 'Outcome better than your declared confidence: your reasoning holds more than you think.'
    },
    reflection: {
      label: 'Reflection (optional)',
      prompt: 'Would your report survive an appeal?',
      options: { holds: 'Yes, it holds', unsure: 'I am not sure', revise: 'I would revise it' },
      thanks: 'Noted — on your device only.'
    },
    selfCheck: {
      titlePre: 'Initial self-check',
      titlePost: 'Final self-check',
      buttonPre: 'Initial self-check (optional)',
      buttonPost: 'Final self-check (optional)',
      formative: 'A LOCAL formative tool: not a certified assessment, never sent anywhere, and deleted when you reset the game.',
      questionLabel: 'Question {i} of {total}',
      skip: 'Skip',
      resultLine: 'Correct answers: {correct} of {total}.',
      compareLine: 'Initial self-check: {correct} of {total}.',
      close: 'Close',
      questions: {
        sc_prohibited: {
          q: 'Which of these situations is a practice PROHIBITED by the AI Act?',
          options: ['A municipal chatbot answering questions about services', 'A public social score conditioning access to services', 'An anti-spam filter in an email client']
        },
        sc_high_risk: {
          q: 'What does it mean that a system is "high-risk"?',
          options: ['Using it is forbidden', 'It is experimental and untested', 'It is permitted, but under strict duties on data, documentation and oversight']
        },
        sc_transparency: {
          q: 'A public body uses a chatbot with citizens. What does the AI Act require?',
          options: ['That people know they are interacting with a machine', 'That the chatbot is switched off outside office hours', 'Nothing: chatbots are not covered by the regulation']
        },
        sc_oversight: {
          q: 'When is human oversight genuinely "effective"?',
          options: ['When a person signs off the system\'s decisions', 'When the system is very accurate', 'When the overseer understands the system and can overturn its output']
        },
        sc_actor: {
          q: 'Who answers for the correct USE of an AI system bought from a vendor?',
          options: ['Only the vendor who built it', 'Also whoever uses it (the deployer), for the concrete use', 'Nobody, if the system is certified']
        },
        sc_context: {
          q: 'Can the same technology change risk category?',
          options: ['Yes: it depends on the context of use and on who bears the effects', 'No: the category depends only on the algorithm', 'Only if the vendor changes']
        }
      }
    }
  }
  ,
  a11y: {
    readingShow: 'Screen text',
    readingHide: 'Hide text',
    readingNote: 'Read-only panel: actions are performed in the game, by pointer or keyboard.',
    mobileContinue: 'Continue anyway',
    outcomeAnnounced: 'Report outcome: {outcome}.',
    mapTitle: 'Civic map',
    mapHint: 'Arrow keys cycle the open case files, ENTER opens the selected one.',
    selectedCase: 'Selected: {name}',
    evidenceHint: 'Keys 1–{n}: open an exhibit, then press again to cite it. ENTER proceeds when possible.',
    evidenceCited: 'cited in the report',
    decisionTitle: 'Decision — {step}',
    reportTitle: 'Inspection report',
    briefingTitle: 'Initial briefing',
    finaleTitle: 'Final report'
  }
};
