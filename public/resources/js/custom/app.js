App = {
  Config: {
    addHpDelta: 30,
    draftRoundTime: 11.5,
    firstNotificationBeepTime: 30,
    gameWonPhrases: [
      '{winner} destruiu o deck fraco do {loser}',
      '{winner} mandou {loser} de volta pro deckbuilding',
      'Que vergonha, {loser}. {winner} levou a melhor de três',
      '{winner} fechou a melhor de três. {loser}, pode ir guardando as cartas',
      'Acabou pra {loser}. {winner} venceu e já tá pedindo o próximo',
      '{loser} perdeu a série pra {winner}. Talvez seja hora de procurar outro hobby',
      '{winner} derrotou {loser}. Foi tão feio que o juiz desviou o olhar',
      '{loser}, não foi azar. {winner} é melhor mesmo',
      '{winner} venceu a série e {loser} já tá culpando o draft, como sempre',
      'Placar final: {winner} em festa, {loser} em luto',
      '{loser} draftou com o coração e perdeu com ele também. Vitória de {winner}',
      '{winner} levou a melhor de três e {loser} levou uma lição',
      'Chamem uma ambulância, {winner} fechou a série contra {loser}',
      '{loser} veio buscar vitória e saiu com um booster de humilhação',
      'GG, {loser}. Na verdade, nem foi tão GG assim. {winner} venceu',
      'Se é pra jogar assim {loser}, que nem saísse de casa. {winner} levou mais uma',
    ],
    hpProccessTime: 800,
    majorRoundTimeDecrease: 8,
    majorRoundTimeMax: 10,
    matchWonPhrases: [
      '{winner} amassou {loser}',
      '{loser} levou uma surra de {winner}',
      'Ponto pro {winner}',
      '{winner} passou o trator em {loser}',
      '{loser} embaralhou, comprou e perdeu. Ponto pra {winner}',
      '{winner} fez {loser} querer pedir mulligan da vida',
      'Alguém chama um juiz, {winner} acabou de humilhar {loser}',
      '{loser} jogou como quem viu as cartas pela primeira vez hoje. Ponto pra {winner}',
      '{winner} um, {loser} zero. E a dignidade de {loser} também zero',
      '{loser}, o deck até que é bom, o problema é quem pilota. Ponto pra {winner}',
      '{winner} mandou {loser} pro cemitério, sem direito a reanimação',
      '{loser} morreu com cinco terrenos na mão. Ponto pra {winner}',
      'Vira, ataca, acabou. {winner} nem suou contra {loser}',
      '{loser} tomou dano letal de {winner} e um pouco de vergonha também',
      '{winner} jogou com o deck, {loser} jogou com a sorte. E faltou sorte.',
    ],
    minorRoundTimeDecrease: 3,
    minorRoundTimeMax: 5,
    secondNotificationBeepTime: 20,
    suggestedMatchesShown: 2,
    tenSecondsPhrases: [
      'Dez segundos! Escolhe logo essa carta',
      'O tempo tá acabando, decide aí',
      'Últimos segundos, larga a dúvida e pega a carta',
      'Dez segundos. Pega a mais brilhante e reza',
      'Acabou a moleza, dez segundos',
      'Corre que o tempo tá voando',
      'Quem não escolher agora vai ficar com o terreno básico',
      'Tic tac, tic tac, dez segundos',
      'Dez segundos! Não é hora de ler o texto da carta inteiro',
      'Rápido, que o vizinho tá esperando o pacote',
      'Já era pra ter escolhido, vai, vai, vai',
      'Contagem final, dez segundos pra fazer o pick',
    ],
    thirdNotificationBeepTime: 10,
    thirtySecondsPhrases: [
      'Olha o churros',
      'Olha a pamonha',
      'Chegou o caminhão do gás na sua rua',
      'Foi aqui que pediram um xis?',
      'Querem com limão e gelo?',
      'Essas mais de mesa',
      'Pamonhas, pamonhas, pamonhas. Pamonhas de Piracicaba',
      'Olha o picolé! Tem de uva, de morango e de abacaxi',
      'Compro ferro velho, geladeira velha, fogão velho',
      'Tá passando o carro do ovo. Trinta ovos por quinze reais',
      'Quem pediu a calabresa com catupiry?',
      'Desce mais uma porção de fritas pra mesa sete',
      'Atenção, dono do Gol branco, seu carro está bloqueando a garagem',
      'Moço, aceita Pix?',
      'Olha a água de coco geladinha',
      'Quem deixou o feijão no fogo?',
      'O pão de queijo acabou de sair, quentinho',
      'Alguém viu meu guarda-chuva?',
    ],
    timerVoiceRate: 1.2,
    twentySecondsPhrases: [
      'Vinte emrabar',
      'Vinte trazer mais terrenos',
      'Vinte pontos de vida',
      'Vinte avisar que o tempo tá acabando',
      'Vinte buscar pra jogar',
      'Vinte cobrar aquele Pix',
      'Vinte dizer que esse pick tá errado',
      'Vinte entregar um booster novinho',
      'Vinte devolver o terreno que você esqueceu',
      'Vinte salvar desse draft',
      'Vinte vender um consórcio',
      'Vinte contar um segredo: ninguém entendeu esse deck',
      'Vinte dar um abraço, que esse draft tá difícil',
      'Vinte lembrar que mana screw não é desculpa',
      'Vinte pedir pra passar as cartas logo',
    ],
    voiceLang: 'pt-BR',
    voiceRate: 1,
  },

  Keys: {
    mouseRight: false,
    touch: false,
  },

  Data: {
    name: '',

    values: {
      currentTime: 0,
      draftTimer: 0,
      roundsLeft: 0,
      currentOrientation: 'none',
    },

    players: {},

    tournament: {},
  },

  Sockets: {},

  Utils: {
    /**
     * Shows a dialog that stays open until the user picks one of its buttons
     *
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {string} type Kind of the dialog, used for its style (error or confirmation)
     * @param {string} text Message shown to the user
     * @param {{label: string, action?: () => void}[]} buttons Buttons that close the dialog
     * @param {HTMLElement} [content] Extra element shown between the message and the buttons
     */
    dialogPopup(type, text, buttons, content) {
      const dialog = document.createElement('dialog');
      const message = document.createElement('p');
      const actions = document.createElement('div');

      dialog.className = `popup-dialog popup-${type}`;
      message.textContent = text;
      actions.className = 'popup-actions';

      buttons.forEach(({ label, action }) => {
        const button = document.createElement('button');

        button.type = 'button';
        button.className = 'button';
        button.textContent = label;
        button.addEventListener('click', () => {
          dialog.close();
          action?.();
        });
        actions.append(button);
      });

      dialog.addEventListener('close', () => dialog.remove());
      dialog.append(...[message, content, actions].filter(Boolean));
      document.body.append(dialog);
      dialog.showModal();
    },

    /**
     * Shows a message at the top of the screen that disappears by itself
     *
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {string} type Kind of the message, used for its style (success or warning)
     * @param {string} text Message shown to the user
     */
    toastPopup(type, text) {
      let container = document.querySelector('#toasts');

      if (!container) {
        container = document.createElement('div');
        container.id = 'toasts';
        document.body.append(container);
      }

      const toast = document.createElement('div');

      toast.className = `toast popup-${type}`;
      toast.setAttribute('role', 'status');
      toast.textContent = text;
      container.append(toast);

      setTimeout(() => toast.remove(), 3000);
    },

    /**
     * Default template for the confirmation popup.
     *
     * @param {string} text Question shown to the user
     * @param {() => void} [yesAction] Called when the user clicks "Yes"
     * @param {() => void} [noAction] Called when the user clicks "No"
     */
    confirmPopup(text, yesAction, noAction) {
      App.Utils.dialogPopup('confirmation', text, [
        { label: 'Yes', action: yesAction },
        { label: 'No', action: noAction },
      ]);
    },

    /**
     * Default template for the error popup.
     *
     * @param {string} text Error message shown to the user
     */
    errorPopup(text) {
      App.Utils.dialogPopup('error', text, [{ label: 'OK' }]);
    },

    /**
     * Default template for the success popup.
     *
     * @param {string} text Success message shown to the user
     */
    successPopup(text) {
      App.Utils.toastPopup('success', text);
    },

    /**
     * Default template for the warning popup.
     *
     * @param {string} text Warning message shown to the user
     */
    warningPopup(text) {
      App.Utils.toastPopup('warning', text);
    },

    /**
     * Shuffles an array
     *
     * @private
     * @author knuth.shuffle, mauricio.araldi
     * @since 0.5.0
     *
     * @param {Array} array Array to be shuffled
     * @param {Integer} times How many times the array will be shuffled
     * @returns {Array} The shuffled array
     */
    shuffle(array, times) {
      let currentIndex = array.length;

      // While there remain elements to shuffle...
      while (currentIndex !== 0) {
        // Pick a remaining element...
        const randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex -= 1;

        // And swap it with the current element.
        const temporaryValue = array[currentIndex];
        array[currentIndex] = array[randomIndex];
        array[randomIndex] = temporaryValue;
      }

      return times-- > 0 ? App.Utils.shuffle(array, times) : array;
    },

    /**
     * Tells if the voice announcements are enabled in this browser
     *
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @returns {boolean} If the voice is enabled
     */
    isVoiceEnabled() {
      try {
        return localStorage.getItem('voiceEnabled') !== 'false';
      } catch {
        return true;
      }
    },

    /**
     * Enables or disables the voice announcements in this browser
     *
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {boolean} enabled If the voice should be enabled
     */
    setVoiceEnabled(enabled) {
      try {
        localStorage.setItem('voiceEnabled', String(enabled));
      } catch {}
    },

    /**
     * Tells if the browser has voices to speak with, warning the user when it doesn't. On Linux,
     * browsers only get voices from a speech engine installed in the system
     *
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @returns {boolean} If the browser can speak
     */
    checkVoices() {
      const hasVoices = 'speechSynthesis' in window && speechSynthesis.getVoices().length > 0;

      if (!hasVoices) {
        App.Utils.toastPopup(
          'warning',
          'No voices found in this browser. Install a speech engine and restart the browser.'
        );
      }

      return hasVoices;
    },

    /**
     * Finds the voice to speak a language: the exact language first, then any of its regions.
     * Plain voices win over the variants some engines add, like espeak-ng's "+Robot" ones
     *
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {SpeechSynthesisVoice[]} voices Voices available in the browser
     * @param {string} lang Language of the voice, like 'pt-BR'
     * @returns {SpeechSynthesisVoice | null} The best voice found, if any
     */
    findVoice(voices, lang) {
      const normalize = (voiceLang) => voiceLang.replace('_', '-').toLowerCase();
      const exactLang = normalize(lang);
      const baseLang = exactLang.split('-', 1)[0];
      const isVariant = (voice) => voice.name.includes('+');
      const candidates = [
        voices.filter((voice) => normalize(voice.lang) === exactLang),
        voices.filter((voice) => normalize(voice.lang).startsWith(baseLang)),
      ].find((matches) => matches.length > 0);

      return candidates?.find((voice) => !isVariant(voice)) ?? candidates?.[0] ?? null;
    },

    /**
     * Speaks a text aloud, with a voice of App.Config.voiceLang when the browser has one
     *
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {string} text Text to be spoken
     * @param {number} [rate] Speed of the voice, App.Config.voiceRate when not given
     * @returns {boolean} If the text is being spoken
     */
    speak(text, rate = App.Config.voiceRate) {
      if (!App.Utils.isVoiceEnabled() || !App.Utils.checkVoices()) {
        return false;
      }

      const { voiceLang } = App.Config;
      const voices = speechSynthesis.getVoices();
      const utterance = new SpeechSynthesisUtterance(text);

      utterance.lang = voiceLang;
      utterance.rate = rate;
      utterance.voice = App.Utils.findVoice(voices, voiceLang);

      speechSynthesis.speak(utterance);

      return true;
    },

    /**
     * Picks a random phrase and fills its placeholders, written as {name}
     *
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {string[]} phrases Phrases to pick from
     * @param {{[key: string]: string}} values Values of the placeholders, keyed by their names
     * @returns {string} The filled phrase
     */
    randomPhrase(phrases, values) {
      const phrase = phrases[Math.floor(Math.random() * phrases.length)];

      return phrase.replaceAll(
        /\{(?<name>\w+)\}/gv,
        (placeholder, name) => values[name] ?? placeholder
      );
    },

    /**
     * Shows an element, even if it is hidden by CSS. Dialogs are opened as modals
     *
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {HTMLElement} element Element to be shown
     */
    show(element) {
      if (element instanceof HTMLDialogElement) {
        if (!element.open) {
          element.showModal();
        }

        return;
      }

      element.style.display = '';

      if (getComputedStyle(element).display === 'none') {
        element.style.display = 'block';
      }
    },

    /**
     * Hides an element
     *
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {HTMLElement} element Element to be hidden
     */
    hide(element) {
      if (element instanceof HTMLDialogElement) {
        element.close();
        return;
      }

      element.style.display = 'none';
    },

    /**
     * Toggles the visibility of an element
     *
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {HTMLElement} element Element to be toggled
     */
    toggle(element) {
      const isHidden =
        element instanceof HTMLDialogElement
          ? !element.open
          : getComputedStyle(element).display === 'none';

      if (isHidden) {
        App.Utils.show(element);
      } else {
        App.Utils.hide(element);
      }
    },
  },
};
