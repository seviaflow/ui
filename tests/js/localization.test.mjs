import test from 'node:test';
import assert from 'node:assert/strict';
import { confirmFormExit, uiMessage } from '../../resources/js/messages.js';

for (const [locale, leave, loadError] of [
  ['en', 'Leave this form? Unsaved changes will be lost.', 'The editor could not be loaded.'],
  ['pl', 'Opuścić formularz? Niezapisane zmiany zostaną utracone.', 'Nie udało się wczytać edytora.'],
]) {
  test(`${locale}: cancelling navigation keeps unsaved form changes`, () => {
    const root = { dataset: { sfFormLeaveMessage: leave, sfFormDirty: 'true' } };
    let prevented = false;
    const event = { preventDefault() { prevented = true; } };

    assert.equal(confirmFormExit(root, event, (message) => {
      assert.equal(message, leave);
      return false;
    }), false);
    assert.equal(prevented, true);
    assert.equal(root.dataset.sfFormDirty, 'true');
    assert.equal(root.dataset.sfFormExiting, undefined);

    assert.equal(confirmFormExit(root, event, () => true), true);
    assert.equal(root.dataset.sfFormExiting, 'true');
  });

  test(`${locale}: editor messages use current element translations`, () => {
    const root = { dataset: { sfRichtextLoadError: loadError } };
    assert.equal(uiMessage(root, 'richTextLoadError'), loadError);
    root.dataset.sfRichtextLoadError = 'Changed after Livewire navigation';
    assert.equal(uiMessage(root, 'richTextLoadError'), 'Changed after Livewire navigation');
  });
}

test('previously published views retain English defaults', () => {
  assert.equal(uiMessage({ dataset: {} }, 'formLeave'), 'Leave this form? Unsaved changes will be lost.');
});

const legacyMessages = {
  formLeave: ['Leave this form? Unsaved changes will be lost.', 'Opuścić formularz? Niezapisane zmiany zostaną utracone.'],
  richTextLoading: ['Loading rich text editor…', 'Ładowanie edytora tekstu…'],
  richTextLoadError: ['The rich text editor could not be loaded. You can use the text area or retry.', 'Nie udało się wczytać edytora. Możesz użyć pola tekstowego lub spróbować ponownie.'],
  richTextStartError: ['The rich text editor could not be started. You can use the text area or retry.', 'Nie udało się uruchomić edytora. Możesz użyć pola tekstowego lub spróbować ponownie.'],
  richTextLinkPrompt: ['Enter a safe link URL', 'Wpisz bezpieczny adres odnośnika'],
};

for (const [language, index] of [['pl', 1], ['pl-PL', 1], ['PL_pl', 1], ['en', 0], ['de', 0], ['', 0]]) {
  test(`legacy views use all five messages for declared language ${language || '(none)'}`, () => {
    const root = { dataset: {}, ownerDocument: { documentElement: { lang: language } } };
    for (const [name, translations] of Object.entries(legacyMessages)) {
      assert.equal(uiMessage(root, name), translations[index]);
    }
  });
}

test('nearest language and live locale changes work without guessing browser preference', () => {
  let nearest = 'pl';
  const root = { dataset: {}, ownerDocument: { documentElement: { lang: 'en' } }, closest: () => ({ getAttribute: () => nearest }) };
  assert.equal(uiMessage(root, 'formLeave'), legacyMessages.formLeave[1]);
  nearest = 'en';
  assert.equal(uiMessage(root, 'formLeave'), legacyMessages.formLeave[0]);
  nearest = '';
  assert.equal(uiMessage(root, 'formLeave'), legacyMessages.formLeave[0]);
});

test('host-defined message takes precedence over localized defaults', () => {
  const root = { dataset: { sfFormLeaveMessage: 'Custom confirmation' }, ownerDocument: { documentElement: { lang: 'pl' } } };
  assert.equal(uiMessage(root, 'formLeave'), 'Custom confirmation');
  root.dataset.sfFormLeaveMessage = '';
  assert.equal(uiMessage(root, 'formLeave'), '');
});

test('legacy Polish form retains unsaved edits if navigation is cancelled', () => {
  const root = { dataset: { sfFormDirty: 'true' }, ownerDocument: { documentElement: { lang: 'pl-PL' } } };
  let cancelled = false;
  assert.equal(confirmFormExit(root, { preventDefault() { cancelled = true; } }, (text) => {
    assert.equal(text, legacyMessages.formLeave[1]);
    return false;
  }), false);
  assert.equal(cancelled, true);
  assert.equal(root.dataset.sfFormDirty, 'true');
  assert.equal(root.dataset.sfFormExiting, undefined);
});
