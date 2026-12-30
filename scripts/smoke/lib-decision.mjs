/** Complete the four decision steps, waiting for each rebuilt view. */
export async function completeDecisionWithKeyboard(page, keys = ['1', '1', '2', '2']) {
  const properties = ['classification', 'measure', 'subject', 'motivation'];
  if (keys.length !== properties.length) throw new Error('A decision run requires four choices.');

  await page.waitForFunction(() => {
    const scene = window.game?.scene?.getScene('Decision');
    return scene?.scene?.isActive?.() && !!document.querySelector('#reading-layer h2')?.textContent;
  }, undefined, { timeout: 20000 });

  for (let index = 0; index < properties.length; index += 1) {
    const previousStep = await page.evaluate(() => document.querySelector('#reading-layer h2')?.textContent ?? '');
    await page.keyboard.press(keys[index]);
    await page.waitForFunction(
      ({ property, oldStep }) => {
        const scene = window.game?.scene?.getScene('Decision');
        const step = document.querySelector('#reading-layer h2')?.textContent;
        return scene?.scene?.isActive?.()
          && scene[property] !== null
          && !!step
          && step !== oldStep;
      },
      { property: properties[index], oldStep: previousStep },
      { timeout: 20000 }
    );
    await page.waitForTimeout(200);
  }
}

/**
 * Il tasto da premere al passo 4 per la motivazione ATTESA.
 *
 * Dal 29 dicembre 2026 il passo 4 presenta le tre motivazioni in un ordine
 * derivato dal fascicolo (src/game/data/motivationOrder.ts), così che premere
 * sempre lo stesso tasto non chiuda metà dei casi. `correctMotivation` resta
 * l'indice nei DATI: il tasto è la posizione in cui quella motivazione viene
 * mostrata. Si legge dalla scena viva, quindi funziona anche sul pacchetto
 * compilato, dove i moduli sorgente non sono importabili.
 *
 * La scena Decision deve essere attiva quando questa funzione viene chiamata.
 */
export async function motivationKey(page) {
  const slot = await page.evaluate(() => {
    const scene = window.game.scene.getScene('Decision');
    return scene.motivationSlots.indexOf(scene.caseData.correctMotivation) + 1;
  });
  if (!slot) throw new Error('La scena Decision non espone l\'ordine delle motivazioni.');
  return String(slot);
}
