/**
 * Server controller
 *
 * @param {Window} window The browser window
 */
((window) => {
  let decreaser;
  let streakSpawner;
  const rainbow = ['#e81416', '#ffa500', '#faeb36', '#79c314', '#487de7', '#4b369d', '#70369d'];
  const alarmGifs = ['he-man-dancing.gif', 'he-man-yeah.gif', 'skeletor-angry.gif'];
  const alarmGifLoops = 3;
  const alarmGifHeight = 200;
  const alarmGifTimers = new Set();
  let alarmGifsLoading;

  App.server = (() => {
    /**
     * Default function that contains all event binds related to this module
     *
     * @public
     * @author mauricio.araldi
     * @since 0.6.0
     */
    function bindEvents() {
      /**
       * Adds another field for a player name when bluring from a previous input
       *
       * @author mauricio.araldi
       * @since 0.5.0
       */
      document.addEventListener('focusout', (ev) => {
        if (!ev.target.matches('#player-inputs input:last-child')) {
          return;
        }

        const { value } = ev.target;

        // If blured input doesn't have any value, return
        if (!value) {
          return;
        }

        createPlayerInput();
      });

      /**
       * Submit draft name
       *
       * @author mauricio.araldi
       * @since 0.6.0
       */
      document.querySelector('#submit-draft-name').addEventListener('click', (ev) => {
        setLoading(true);

        const name = document.querySelector('#draft-name > input').value;

        App.Sockets.Server.setDraftName(name);

        createPlayerInput();
        changeScreen('players');
        setLoading(false);
      });

      /**
       * When ENTER is pressed in Draft Name input, submit it
       *
       * @author mauricio.araldi
       * @since 0.6.0
       */
      document.querySelector('#draft-name > input').addEventListener('keyup', (ev) => {
        if (ev.key === 'Enter') {
          document.querySelector('#submit-draft-name').click();
        }
      });

      /**
       * On submitting player names
       *
       * @author mauricio.araldi
       * @since 0.5.0
       */
      document.querySelector('#submit-player-names').addEventListener('click', (ev) => {
        ev.preventDefault();
        if (countFilledPlayerNames() > 1) {
          setLoading(true);

          try {
            buildPlayers();
          } catch (error) {
            return App.Utils.errorPopup(error.message);
          }

          /**
           * When players are loaded, build tournament tables
           */
          document.addEventListener(
            'playersLoaded',
            () => {
              changeScreen('table');

              // Build Tournament
              App.Sockets.Server.getTournamentTable();

              setLoading(false);
            },
            { once: true }
          );
        } else {
          App.Utils.errorPopup('Please input at least 2 non-empty player names.');
        }
      });

      /**
       * On changing scores
       *
       * @author mauricio.araldi
       * @since 0.5.0
       */
      document.addEventListener('focusout', (ev) => {
        const score = ev.target.closest('.score');

        if (!score) {
          return;
        }

        const row = score.closest('tr');
        const { playerId } = score.closest('.player-table').dataset;
        const opponentId = row.dataset.oppId;
        const playerScore = row.querySelector('.player-score').textContent;
        const opponentScore = row.querySelector('.opp-score').textContent;

        // When changing the score of a player, auto switch to the scores
        // of opponent on the same match on blur
        if (score.classList.contains('player-score')) {
          return row.querySelector('.opp-score').focus();
        }

        App.Sockets.Server.updateScore({
          playerId,
          opponentId,
          playerScore,
          opponentScore,
        });
      });

      /**
       * When clicking into the name of the opponent, focus on the scores
       * of the player, instead
       *
       * @author mauricio.araldi
       * @since 0.5.0
       */
      document.addEventListener('click', (ev) => {
        const oppName = ev.target.closest('.opp-name');

        if (!oppName) {
          return;
        }

        oppName.parentElement.querySelector('.player-score').focus();
      });

      /**
       * Turns the voice announcements on or off
       *
       * @author mauricio.araldi
       * @since 0.10.0
       */
      document.querySelector('#toggle-voice').addEventListener('click', (ev) => {
        const isEnabled = !App.Utils.isVoiceEnabled();

        App.Utils.setVoiceEnabled(isEnabled);
        drawVoiceToggle();

        if (isEnabled) {
          App.Utils.checkVoices();
        }
      });

      drawVoiceToggle();

      /**
       * Return to home screen, confirming first when leaving the tournament tables
       *
       * @author mauricio.fiorest
       * @since 0.9.0
       */
      document.querySelector('#home').addEventListener('click', (ev) => {
        const goHome = () => location.assign('/server');

        if (document.querySelector('#tournament-table').classList.contains('hidden')) {
          goHome();
          return;
        }

        App.Utils.confirmPopup('Leave the tables and go back to the home screen?', goHome);
      });

      /**
       * Upon clicking Draft Timer
       *
       * @author mauricio.araldi
       * @since 0.5.0
       */
      document.querySelector('#enter-draft-timer').addEventListener('click', (ev) => {
        if (countFilledPlayerNames() > 1) {
          try {
            buildPlayers();
          } catch (error) {
            return App.Utils.errorPopup(error.message);
          }

          /**
           * Once players are loaded
           */
          document.addEventListener(
            'playersLoaded',
            () => {
              sortPlayerPlaces();
              App.Data.values.currentOrientation = 'Right';

              changeScreen('timer');

              setLoading(false);
            },
            { once: true }
          );
        } else {
          App.Utils.errorPopup('Please input at least 2 non-empty player names.');
        }
      });

      /**
       * Upon initing draft timer
       *
       * @author mauricio.araldi
       * @since 0.5.0
       */
      document.querySelector('#init-timer').addEventListener('click', (ev) => {
        const rounds = Number(document.querySelector('#round-number').value);
        const time = Math.ceil(rounds * App.Config.draftRoundTime);

        App.Data.values.roundsLeft = rounds;
        App.Data.values.draftTimer = time;
        App.Data.values.currentTime = time;

        changeScreen('startTimer');

        document.querySelector('#clock').textContent = App.Data.values.draftTimer;
        document.querySelector('#rounds-left-timer').textContent = App.Data.values.roundsLeft;
        document.querySelector('#rounds-orientation').textContent =
          App.Data.values.currentOrientation;
      });

      /**
       * Upon starting timer
       *
       * @author mauricio.araldi
       * @since 0.5.0
       */
      document.querySelector('#start-timer').addEventListener('click', (ev) => {
        startRoundSound();

        setTimeout(() => {
          changeScreen('timerRunning');

          decreaser = setInterval(() => {
            document.querySelector('#clock').textContent = --App.Data.values.currentTime;
            timeIndicatorSound(App.Data.values.currentTime);

            if (App.Data.values.currentTime !== 0) {
              return;
            }

            clearInterval(decreaser);

            document.querySelector('#alarm-clock-sound').play();

            setTimeout(() => {
              document.body.classList.add('alarm-playing');
              startAlarmStreaks();
            }, 1300);
          }, 1000);
        }, 500);
      });

      /**
       * Upon restarting timer
       *
       * @author mauricio.araldi
       * @since 0.5.0
       */
      document.querySelector('#restart-timer').addEventListener('click', (ev) => {
        stopTimer();

        changeScreen('startTimer');

        App.Data.values.draftTimer -= Math.floor(
          App.Data.values.draftTimer / App.Data.values.roundsLeft
        );

        if (App.Data.values.roundsLeft > App.Config.majorRoundTimeMax) {
          App.Data.values.draftTimer -= App.Config.majorRoundTimeDecrease;
        } else if (App.Data.values.roundsLeft > App.Config.minorRoundTimeMax) {
          App.Data.values.draftTimer -= App.Config.minorRoundTimeDecrease;
        }

        App.Data.values.currentTime = App.Data.values.draftTimer;

        document.querySelector('#clock').textContent = App.Data.values.currentTime;
        document.querySelector('#rounds-left-timer').textContent = --App.Data.values.roundsLeft;
        document.querySelector('#rounds-orientation').textContent =
          App.Data.values.currentOrientation;

        if (App.Data.values.roundsLeft === 0) {
          document.dispatchEvent(new CustomEvent('draft-timer-finished'));
        }
      });

      /**
       * Shows the QR-Code that takes the reader to the counter of this draft
       *
       * @author mauricio.araldi
       * @since 0.10.0
       */
      document.querySelector('#counter-qrcode').addEventListener('click', async (ev) => {
        showCounterQrCode(await getCounterUrl());
      });

      /**
       * Upon clicking Build tables from the draft timer
       *
       * @author mauricio.araldi
       * @since 0.10.0
       */
      document.querySelector('#build-tables').addEventListener('click', (ev) => {
        stopTimer();
        changeScreen('table');
        App.Sockets.Server.getTournamentTable();
      });

      /**
       * Starting new draft round
       *
       * @author mauricio.araldi
       * @since 0.5.0
       */
      document.querySelector('#new-draft-round').addEventListener('click', (ev) => {
        App.Data.values.currentOrientation =
          App.Data.values.currentOrientation === 'Right' ? 'Left' : 'Right';
        changeScreen('newDraftRound');
      });

      /**
       * Return to home screen
       *
       * @author mauricio.araldi
       * @since 0.5.0
       */
      document.querySelector('#return-home').addEventListener('click', (ev) => {
        App.Data.players = {};
        changeScreen('players');
      });

      /**
       * Upon finishing the number of rounds to draft
       *
       * @author mauricio.araldi
       * @since 0.5.0
       */
      document.addEventListener('draft-timer-finished', (ev) => {
        changeScreen('timerFinished');
      });
    }

    /**
     * Default function that runs as soons as the page is loaded and the event binds
     * have been already made (see bindEvents())
     *
     * @public
     * @author mauricio.araldi
     * @since 0.6.0
     */
    function init() {
      changeScreen('draftName');
    }

    /**
     * Points the counter link to the counter of this draft
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     */
    function setCounterLink() {
      const draftId = new URLSearchParams(location.search).get('id');

      document.querySelector('#open-counter').href = `/?id=${encodeURIComponent(draftId)}`;
    }

    /**
     * Gets the address of the counter of this draft that other devices can open. When the page
     * is opened as localhost, the local network address of the server is used in its place
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @returns {Promise<string>} The address of the counter
     */
    async function getCounterUrl() {
      const counterUrl = new URL(document.querySelector('#open-counter').href);
      const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(counterUrl.hostname);

      if (!isLoopback) {
        return counterUrl.href;
      }

      try {
        const response = await fetch('/server/network');
        const { address } = await response.json();

        if (address) {
          counterUrl.hostname = address;
        }
      } catch {
        App.Utils.toastPopup('warning', 'Could not find the local network address');
      }

      return counterUrl.href;
    }

    /**
     * Opens a dialog with a QR-Code pointing to the counter of this draft
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {string} counterUrl Address of the counter
     */
    function showCounterQrCode(counterUrl) {
      const code = qrcode(0, 'M');
      const image = document.createElement('img');

      code.addData(counterUrl);
      code.make();

      image.className = 'counter-qrcode';
      image.src = code.createDataURL(8, 2);
      image.alt = `QR-Code for ${counterUrl}`;

      App.Utils.dialogPopup(
        'confirmation',
        'Scan to open the counter',
        [{ label: 'Close' }],
        image
      );
    }

    /**
     * Draws the player form
     *
     * @public
     * @author mauricio.fiorest
     * @since 0.9.0
     *
     * @param {object} playersData Players of the draft, keyed by player ID (not used yet)
     */
    function initPlayers(playersData) {
      changeScreen('players');
      if (!document.querySelector('#player-inputs input')) {
        createPlayerInput();
      }
    }

    /**
     * Loads previously saved data if exists
     *
     * @public
     * @author mauricio.fiorest
     * @since 0.9.0
     */
    function load() {
      setCounterLink();
      setLoading(true);

      App.Sockets.Server.loadGame();

      setLoading(false);
    }

    /**
     * Build players objects from players list
     *
     * @private
     * @author mauricio.araldi
     * @since 0.5.0
     */
    function buildPlayers() {
      setLoading(true);

      const players = [];

      // Runs trought the inputs with player names
      document.querySelectorAll('#player-names input').forEach((input) => {
        const playerName = input.value;

        // Prevents blank names
        if (!playerName) {
          return;
        }

        if (players.includes(playerName)) {
          setLoading(false);
          throw new Error(`Names can't be equal: ${playerName}`);
        }

        players.push(playerName);
      });

      App.Sockets.Server.setPlayers(players);
    }

    /**
     * Changes app screen. Possible values:
     * -draftName
     * -newDraftRound
     * -players
     * -startTimer
     * -table
     * -timer
     * -timerFinished
     * -timerRunning
     *
     * @private
     * @author mauricio.araldi
     * @since 0.6.0
     *
     * @param {string} screen Name of the screen to show (one of the values above)
     */
    function changeScreen(screen) {
      // Reset everything
      document.querySelector('#buttons').classList.add('hidden');
      document.querySelector('#buttons > #load')?.classList.add('hidden');
      document.querySelector('#open-counter').classList.add('hidden');
      document.querySelector('#toggle-voice').classList.add('hidden');
      document.querySelector('#counter-qrcode').classList.add('hidden');
      document.querySelector('#build-tables').classList.add('hidden');

      document.querySelector('#draft-name').classList.add('hidden');

      document.querySelector('#draft-timer').classList.add('hidden');
      document.querySelector('#draft-timer > #draft-finished').classList.add('hidden');
      document.querySelector('#draft-timer > #draft-timer-runner').classList.add('hidden');
      document.querySelector('#draft-timer > #draft-timer-settings').classList.add('hidden');
      document.querySelector('#draft-timer > #draft-timer-places').classList.add('hidden');
      document.querySelector('#draft-timer #restart-timer').classList.add('hidden');
      document.querySelector('#draft-timer #start-timer').classList.add('hidden');

      document.querySelector('#player-names').classList.add('hidden');

      document.querySelector('#tournament-table').classList.add('hidden');

      // Shows what must be shown
      switch (screen) {
        case 'draftName': {
          document.querySelector('#draft-name').classList.remove('hidden');
          document.querySelector('#buttons').classList.remove('hidden');
          document.querySelector('#buttons > #load')?.classList.remove('hidden');
          break;
        }

        case 'players': {
          document.querySelector('#buttons').classList.remove('hidden');
          document.querySelector('#buttons > #load')?.classList.remove('hidden');
          document.querySelector('#player-names').classList.remove('hidden');
          break;
        }

        case 'table': {
          document.querySelector('#open-counter').classList.remove('hidden');
          document.querySelector('#counter-qrcode').classList.remove('hidden');
          document.querySelector('#toggle-voice').classList.remove('hidden');
          document.querySelector('#buttons').classList.remove('hidden');
          document.querySelector('#buttons > #load')?.classList.remove('hidden');
          document.querySelector('#tournament-table').classList.remove('hidden');
          break;
        }

        case 'timer': {
          document.querySelector('#draft-timer').classList.remove('hidden');
          document.querySelector('#draft-timer > #draft-timer-settings').classList.remove('hidden');
          document.querySelector('#draft-timer > #draft-timer-places').classList.remove('hidden');
          break;
        }

        case 'startTimer': {
          document.querySelector('#draft-timer').classList.remove('hidden');
          document.querySelector('#draft-timer > #draft-timer-runner').classList.remove('hidden');
          document.querySelector('#draft-timer #start-timer').classList.remove('hidden');
          break;
        }

        case 'timerRunning': {
          document.querySelector('#draft-timer').classList.remove('hidden');
          document.querySelector('#draft-timer > #draft-timer-runner').classList.remove('hidden');
          document.querySelector('#draft-timer #restart-timer').classList.remove('hidden');
          break;
        }

        case 'newDraftRound': {
          document.querySelector('#draft-timer').classList.remove('hidden');
          document.querySelector('#draft-timer > #draft-timer-settings').classList.remove('hidden');
          break;
        }

        case 'timerFinished': {
          document.querySelector('#draft-timer').classList.remove('hidden');
          document.querySelector('#draft-timer > #draft-finished').classList.remove('hidden');
          break;
        }

        default: {
          App.Utils.errorPopup(`Invalid screen to load: ${screen}`);
          break;
        }
      }

      if (document.querySelector('#draft-timer').classList.contains('hidden')) {
        return;
      }

      document.querySelector('#buttons').classList.remove('hidden');
      document.querySelector('#build-tables').classList.remove('hidden');
    }

    /**
     * Stops the running draft timer and any alarm being played
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     */
    function stopTimer() {
      const alarmClockSound = document.querySelector('#alarm-clock-sound');

      document.body.classList.remove('alarm-playing');
      stopAlarmStreaks();
      alarmClockSound.pause();
      alarmClockSound.currentTime = 0;

      clearInterval(decreaser);
    }

    /**
     * Creates a new player input
     *
     * @private
     * @author mauricio.araldi
     * @since 0.5.0
     */
    function createPlayerInput() {
      const playerNumber = document.querySelectorAll('#player-inputs input').length + 1;
      const newInput = document.createElement('input');

      newInput.id = 'player-' + playerNumber;
      newInput.placeholder = 'Player ' + playerNumber;

      newInput.addEventListener('keypress', (ev) => {
        if (ev.key === 'Enter') {
          ev.currentTarget.blur();
        }
      });

      document.querySelector('#player-inputs').append(newInput);

      newInput.focus();
    }

    /**
     * Plays the sound sequence that indicate round start
     *
     * @private
     * @author mauricio.araldi
     * @since 0.5.0
     */
    function startRoundSound() {
      document.querySelector('#hi-beep-sound').play();
      setTimeout(() => {
        document.querySelector('#hi-beep-sound').pause();
        document.querySelector('#hi-beep-sound').currentTime = 0;

        document.querySelector('#hi-beep-sound').play();
        setTimeout(() => {
          document.querySelector('#hi-beep-sound').pause();
          document.querySelector('#hi-beep-sound').currentTime = 0;

          document.querySelector('#chime-sound').play();
          setTimeout(() => {
            document.querySelector('#chime-sound').pause();
            document.querySelector('#chime-sound').currentTime = 0;
          }, 1000);
        }, 500);
      }, 500);
    }

    /**
     * Indicates time trough beeps
     *
     * @private
     * @author mauricio.araldi
     * @since 0.5.0
     *
     * @param {number} time Seconds left in the current round
     */
    function timeIndicatorSound(time) {
      switch (time) {
        case App.Config.firstNotificationBeepTime: {
          if (speakTimerPhrase(App.Config.thirtySecondsPhrases)) {
            break;
          }

          document.querySelector('#hi-beep-sound').play();
          setTimeout(() => {
            document.querySelector('#hi-beep-sound').pause();
            document.querySelector('#hi-beep-sound').currentTime = 0;
          }, 500);

          break;
        }

        case App.Config.secondNotificationBeepTime: {
          if (speakTimerPhrase(App.Config.twentySecondsPhrases)) {
            break;
          }

          document.querySelector('#lo-beep-sound').play();
          setTimeout(() => {
            document.querySelector('#lo-beep-sound').pause();
            document.querySelector('#lo-beep-sound').currentTime = 0;

            document.querySelector('#hi-beep-sound').play();
            setTimeout(() => {
              document.querySelector('#hi-beep-sound').pause();
              document.querySelector('#hi-beep-sound').currentTime = 0;
            }, 500);
          }, 500);

          break;
        }

        case App.Config.thirdNotificationBeepTime: {
          if (speakTimerPhrase(App.Config.tenSecondsPhrases)) {
            break;
          }

          document.querySelector('#lo-beep-sound').play();
          setTimeout(() => {
            document.querySelector('#lo-beep-sound').pause();
            document.querySelector('#lo-beep-sound').currentTime = 0;

            document.querySelector('#lo-beep-sound').play();
            setTimeout(() => {
              document.querySelector('#lo-beep-sound').pause();
              document.querySelector('#lo-beep-sound').currentTime = 0;

              document.querySelector('#hi-beep-sound').play();
              setTimeout(() => {
                document.querySelector('#hi-beep-sound').pause();
                document.querySelector('#hi-beep-sound').currentTime = 0;
              }, 500);
            }, 500);
          }, 500);

          break;
        }
        // No default
      }
    }

    /**
     * Speaks a random phrase of the draft timer, a bit faster than the other announcements
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {string[]} phrases Phrases to pick from
     * @returns {boolean} If the phrase is being spoken
     */
    function speakTimerPhrase(phrases) {
      return App.Utils.speak(App.Utils.randomPhrase(phrases, {}), App.Config.timerVoiceRate);
    }

    /**
     * Speaks the matches and games won between two versions of the tournament. When a game
     * (best-of-three) is closed between two players, only its winner is announced
     *
     * @public
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {{[playerId: string]: {[oppId: string]: {matchesWon: number}}}} [previous] Tournament
     * before the change
     * @param {{[playerId: string]: {[oppId: string]: {matchesWon: number}}}} current Tournament
     * after the change
     */
    function announceResults(previous, current) {
      if (!previous || Object.keys(previous).length === 0) {
        return;
      }

      Object.entries(current).forEach(([playerId, results]) => {
        Object.keys(results).forEach((opponentId) => {
          // Each pair of players appears twice in the tournament, so handle it only once
          if (playerId > opponentId) {
            return;
          }

          const wins = [
            pairResultChange(previous, current, playerId, opponentId),
            pairResultChange(previous, current, opponentId, playerId),
          ].filter((change) => change.matchesGained > 0);
          const gameWins = wins.filter((change) => change.isGameWon);

          (gameWins.length > 0 ? gameWins : wins).forEach(({ winner, loser, isGameWon }) => {
            const phrases = isGameWon ? App.Config.gameWonPhrases : App.Config.matchWonPhrases;

            App.Utils.speak(App.Utils.randomPhrase(phrases, { winner, loser }));
          });
        });
      });
    }

    /**
     * Tells how the matches won by a player against an opponent changed between two versions
     * of the tournament
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {{[playerId: string]: {[oppId: string]: {matchesWon: number}}}} previous Tournament
     * before the change
     * @param {{[playerId: string]: {[oppId: string]: {matchesWon: number}}}} current Tournament
     * after the change
     * @param {string} winner ID of the player whose matches are checked
     * @param {string} loser ID of the opponent
     * @returns {{winner: string, loser: string, matchesGained: number, isGameWon: boolean}} The
     * change of the player against the opponent
     */
    function pairResultChange(previous, current, winner, loser) {
      const matchesWon = Number(current[winner]?.[loser]?.matchesWon ?? 0);
      const previousMatchesWon = Number(previous[winner]?.[loser]?.matchesWon ?? 0);

      return {
        winner,
        loser,
        matchesGained: matchesWon - previousMatchesWon,
        isGameWon: Math.trunc(matchesWon / 2) > Math.trunc(previousMatchesWon / 2),
      };
    }

    /**
     * Shows if the voice is enabled in its toggle button
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     */
    function drawVoiceToggle() {
      const enabled = App.Utils.isVoiceEnabled();
      const button = document.querySelector('#toggle-voice');

      button.setAttribute('aria-pressed', String(enabled));
      button.textContent = enabled ? 'Voice on' : 'Voice off';
    }

    /**
     * Draws onscreen the players table
     *
     * @public
     * @author mauricio.araldi
     * @since 0.6.0
     */
    function drawTournamentTable() {
      const tables = document.querySelector('#tables');

      changeScreen('table');
      tables.replaceChildren();

      App.Data.standings.forEach((playerId, index) => {
        tables.append(buildPlayerTable(playerId, index + 1));
      });

      setLoading(false);
    }

    /**
     * Build the HTML table of a player
     *
     * @private
     * @author mauricio.araldi
     * @since 0.5.0
     *
     * @param {string} playerId ID of the player whose table is built
     * @param {number} position Current ranking position of the player
     * @returns {HTMLTableElement} The player's table element
     */
    function buildPlayerTable(playerId, position) {
      const player = App.Data.players[playerId];
      const playerTable = App.Data.tournament[playerId];
      const htmlTable = createElement('table', 'player-table');
      const positionTr = createElement('tr', 'position');
      const positionTh = createElement('th', '', position + 'º');
      let isCreatePlayerName = true;

      positionTh.colSpan = 5;
      positionTr.append(positionTh);
      htmlTable.dataset.playerId = playerId;
      htmlTable.append(positionTr);

      // Runs all the players to build the matches of a player
      for (const [opponentId, opponent] of Object.entries(App.Data.players)) {
        const tr = createElement('tr');
        const playerScore = createElement('td', 'score player-score');
        const divider = createElement('td', 'divider', 'X');
        const oppScore = createElement('td', 'score opp-score');
        const oppName = createElement('td', 'opp-name', opponent.id);

        // If the opponent is the same of player, doesn't create match
        if (player.id === opponent.id) {
          continue;
        }

        // Data opp index
        tr.dataset.oppId = opponentId;
        playerScore.contentEditable = 'true';
        oppScore.contentEditable = 'true';

        if (isCreatePlayerName) {
          const playerName = createElement('td', 'player-name');

          playerName.rowSpan = Object.keys(App.Data.players).length;
          playerName.append(
            createElement('p', '', player.id),
            createElement('p', 'player-games-score'),
            createElement('p', 'player-matches-score'),
            createElement('p', 'player-suggestions')
          );
          tr.append(playerName);
          isCreatePlayerName = false;
        }

        // Adjust scores
        const { matchesWon, matchesLost } = playerTable[opponentId];
        playerScore.textContent = matchesWon || (matchesLost ? '0' : '');
        oppScore.textContent = matchesLost || (matchesWon ? '0' : '');

        if (matchesWon > 1 && matchesWon > matchesLost) {
          tr.classList.add('win');
        } else if (matchesLost > 1 && matchesLost > matchesWon) {
          tr.classList.add('loss');
        }

        tr.append(playerScore, divider, oppScore, oppName);

        htmlTable.append(tr);
      }

      htmlTable.querySelector('.player-games-score').textContent =
        `Games: ${player.gamesWon}/${player.gamesWon + player.gamesLost}`;
      htmlTable.querySelector('.player-matches-score').textContent =
        `Matches: ${player.matchesWon}/${player.matchesWon + player.matchesLost}`;
      drawPlayerSuggestions(htmlTable);

      return htmlTable;
    }

    /**
     * Sort places for players
     *
     * @private
     * @author mauricio.araldi
     * @since 0.5.0
     */
    function sortPlayerPlaces() {
      // Shuffle three times
      const order = App.Utils.shuffle(Object.values(App.Data.players), 3);

      const placesElement = document.querySelector('#draft-timer-places > span');
      let places = placesElement.textContent;

      order.forEach((player) => {
        places += ` ${player.id}, `;
      });

      placesElement.textContent = places.slice(0, -2);
    }

    /**
     * Toggles the screen block and loader
     *
     * @private
     * @author mauricio.araldi
     * @since  0.6.0
     *
     * @param {boolean} isLoading If the app is loading or not
     */
    function setLoading(isLoading) {
      if (!isLoading) {
        document.querySelector('#loader')?.remove();
        return;
      }

      const loader = createElement('div', '', 'Loading');

      loader.id = 'loader';
      document.body.append(loader);
    }

    /**
     * Counts how many player name inputs are filled
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @returns {number} Amount of non-empty player names
     */
    function countFilledPlayerNames() {
      return [...document.querySelectorAll('#player-names input')].filter(
        (input) => input.value.length > 0
      ).length;
    }

    /**
     * Creates an HTML element
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {string} tagName HTML tag to create, like 'td' or 'p'
     * @param {string} [className] Space-separated CSS classes to add
     * @param {string|number} [textContent] Text shown inside the element
     * @returns {HTMLElement} The created element
     */
    function createElement(tagName, className, textContent) {
      const element = document.createElement(tagName);

      if (className) {
        element.className = className;
      }

      if (textContent !== undefined) {
        element.textContent = textContent;
      }

      return element;
    }

    /**
     * Starts sending colored streaks flying across the screen
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     */
    function startAlarmStreaks() {
      const container = createElement('div');

      container.id = 'alarm-streaks';
      document.body.append(container);
      startAlarmGifs();

      streakSpawner = setInterval(() => {
        const amount = 1 + Math.floor(Math.random() * 3);

        for (let index = 0; index < amount && container.childElementCount < 120; index++) {
          spawnStreak(container);
        }
      }, 60);
    }

    /**
     * Creates a streak with random direction, size, speed and color
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {HTMLElement} container Element the streak flies inside
     */
    function spawnStreak(container) {
      const streak = createElement('div', 'alarm-streak');
      const random = (min, max) => {
        const distance = Math.random() * (max - min);

        return min + distance;
      };

      streak.style.setProperty('--angle', `${random(0, 360)}deg`);
      streak.style.setProperty('--offset', `${random(-50, 50)}vmax`);
      streak.style.setProperty('--length', `${random(20, 80)}vmax`);
      streak.style.setProperty('--thickness', `${random(2, 12)}px`);
      streak.style.setProperty('--color', rainbow[Math.floor(Math.random() * rainbow.length)]);
      streak.style.animationDuration = `${random(300, 900)}ms`;
      streak.addEventListener('animationend', () => streak.remove());

      container.append(streak);
    }

    /**
     * Reads the size and the duration of one loop of a GIF from its file
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {ArrayBuffer} buffer Content of the GIF file
     * @returns {{width: number, height: number, loopDuration: number}} Size in pixels and
     * duration of one loop in milliseconds
     */
    function readGifInfo(buffer) {
      const view = new DataView(buffer);
      let loopDuration = 0;

      for (let index = 13; index < view.byteLength - 6; index++) {
        const isFrameDelay =
          view.getUint8(index) === 0x21 &&
          view.getUint8(index + 1) === 0xf9 &&
          view.getUint8(index + 2) === 0x04;

        if (!isFrameDelay) {
          continue;
        }

        const delay = view.getUint16(index + 4, true);

        loopDuration += (delay < 2 ? 10 : delay) * 10;
        index += 7;
      }

      return {
        width: view.getUint16(6, true),
        height: view.getUint16(8, true),
        loopDuration: loopDuration || 1000,
      };
    }

    /**
     * Loads the alarm GIFs once, keeping their content and information
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @returns {Promise<{blob: Blob, width: number, height: number, loopDuration: number}[]>}
     * The loaded GIFs
     */
    function loadAlarmGifs() {
      alarmGifsLoading ??= Promise.all(
        alarmGifs.map(async (fileName) => {
          const response = await fetch(`resources/images/${fileName}`);
          const blob = await response.blob();

          return { blob, ...readGifInfo(await blob.arrayBuffer()) };
        })
      );

      return alarmGifsLoading;
    }

    /**
     * Shows each alarm GIF at a random place on the screen
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     */
    async function startAlarmGifs() {
      const container = createElement('div');

      container.id = 'alarm-gifs';
      document.body.append(container);

      try {
        const gifs = await loadAlarmGifs();

        gifs.forEach((gif) => showAlarmGif(container, gif));
      } catch (error) {
        console.error('Could not load the alarm GIFs', error);
      }
    }

    /**
     * Shows a GIF at a random place until it plays its loops, then shows it somewhere else
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {HTMLElement} container Element the GIF appears inside
     * @param {{blob: Blob, width: number, height: number, loopDuration: number}} gif GIF to show
     */
    function showAlarmGif(container, gif) {
      if (!container.isConnected) {
        return;
      }

      const image = createElement('img', 'alarm-gif');
      const width = (gif.width / gif.height) * alarmGifHeight;
      const left = Math.random() * Math.max(0, window.innerWidth - width);
      const top = Math.random() * Math.max(0, window.innerHeight - alarmGifHeight);
      const url = URL.createObjectURL(gif.blob);

      image.src = url;
      image.alt = '';
      image.style.left = `${left}px`;
      image.style.top = `${top}px`;
      container.append(image);

      const timer = setTimeout(() => {
        alarmGifTimers.delete(timer);
        image.remove();
        URL.revokeObjectURL(url);
        showAlarmGif(container, gif);
      }, gif.loopDuration * alarmGifLoops);

      alarmGifTimers.add(timer);
    }

    /**
     * Stops the streaks and removes the ones still on screen
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     */
    function stopAlarmStreaks() {
      clearInterval(streakSpawner);
      document.querySelector('#alarm-streaks')?.remove();
      alarmGifTimers.forEach((timer) => clearTimeout(timer));
      alarmGifTimers.clear();
      document.querySelector('#alarm-gifs')?.remove();
    }

    /**
     * Draws suggested matches on screen, in the table of each player
     *
     * @public
     * @author mauricio.araldi
     * @since 0.6.0
     *
     * @param {string[][]} data Rounds of suggested matches received from server, each match
     * formatted as "player x opponent"
     */
    function drawSuggestedMatches(data) {
      App.Data.suggestedMatches = data;

      document.querySelectorAll('.player-table').forEach((htmlTable) => {
        drawPlayerSuggestions(htmlTable);
      });
    }

    /**
     * Draws in a player table the opponents of the next suggested matches of that player (only
     * the first App.Config.suggestedMatchesShown are drawn)
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {HTMLTableElement} htmlTable Player table, with the player ID in its dataset
     */
    function drawPlayerSuggestions(htmlTable) {
      const { playerId } = htmlTable.dataset;
      const suggestions = htmlTable.querySelector('.player-suggestions');
      const opponentIds = Object.keys(App.Data.players).filter((id) => id !== playerId);
      const opponents = (App.Data.suggestedMatches ?? [])
        .flat()
        .map((match) =>
          opponentIds.find(
            (opponentId) =>
              match === `${playerId} x ${opponentId}` || match === `${opponentId} x ${playerId}`
          )
        )
        .filter(Boolean)
        .slice(0, App.Config.suggestedMatchesShown);

      suggestions.replaceChildren(
        createElement('span', 'suggestions-label', 'Suggestions:'),
        ...(opponents.length > 0
          ? opponents.map((opponentId) => createElement('span', 'suggested-match', opponentId))
          : ['-'])
      );
    }

    return {
      announceResults,
      bindEvents,
      drawSuggestedMatches,
      drawTournamentTable,
      initPlayers,
      load,
      init,
    };
  })();

  // DOM Ready -- initializes the module
  document.addEventListener('DOMContentLoaded', () => {
    App.server.bindEvents();
    App.server.load();
  });
})(window);
