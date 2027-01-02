// Defaults keep previously published application views usable after an asset update.
// Current views supply these values through Laravel translations on each element.
const messages = {
  formLeave: ['sfFormLeaveMessage', 'Leave this form? Unsaved changes will be lost.', 'Opuścić formularz? Niezapisane zmiany zostaną utracone.'],
  richTextLoading: ['sfRichtextLoadingMessage', 'Loading rich text editor…', 'Ładowanie edytora tekstu…'],
  richTextLoadError: ['sfRichtextLoadError', 'The rich text editor could not be loaded. You can use the text area or retry.', 'Nie udało się wczytać edytora. Możesz użyć pola tekstowego lub spróbować ponownie.'],
  richTextStartError: ['sfRichtextStartError', 'The rich text editor could not be started. You can use the text area or retry.', 'Nie udało się uruchomić edytora. Możesz użyć pola tekstowego lub spróbować ponownie.'],
  richTextLinkPrompt: ['sfRichtextLinkPrompt', 'Enter a safe link URL', 'Wpisz bezpieczny adres odnośnika'],
};

// A rendered Laravel translation (including host overrides) always wins.
// Legacy views without message attributes use their nearest declared language,
// not the browser preference. Unknown languages keep the English default.
const fallbackLocale = (root) => {
  const language = root.closest?.('[lang]')?.getAttribute('lang')
    ?? root.ownerDocument?.documentElement?.lang
    ?? '';

  return language.trim().toLowerCase().split(/[-_]/)[0];
};

export const uiMessage = (root, name) => {
  const [attribute, english, polish] = messages[name];

  return root.dataset[attribute] ?? (fallbackLocale(root) === 'pl' ? polish : english);
};

export const confirmFormExit = (root, event, confirm = (message) => window.confirm(message)) => {
  if (!confirm(uiMessage(root, 'formLeave'))) {
    event.preventDefault();

    return false;
  }

  root.dataset.sfFormExiting = 'true';

  return true;
};
