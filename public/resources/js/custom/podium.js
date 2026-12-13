/**
 * Podium of the tournament, with the first three places of the standings
 *
 * @param {Window} window The browser window
 */
((window) => {
  const shownPlaces = 3;
  const displayOrder = [2, 1, 3];

  App.Podium = (() => {
    /**
     * Draws the podium, with the second place on the left and the third on the right
     *
     * @public
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {string[]} standings Player IDs, sorted from the first place
     * @param {{[playerId: string]: {gamesWon: number}}} players Players of the draft
     */
    function draw(standings, players) {
      const places = displayOrder
        .filter((place) => place <= Math.min(shownPlaces, standings.length))
        .map((place) => buildPlace(place, standings[place - 1], players[standings[place - 1]]));

      document.querySelector('#podium-places').replaceChildren(...places);
    }

    /**
     * Builds one place of the podium: the player above a step with the place number
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     *
     * @param {number} place Position of the player, from 1
     * @param {string} playerId ID of the player in that place, also shown as their name
     * @param {{gamesWon: number}} [player] Data of the player
     * @returns {HTMLElement} The place element
     */
    function buildPlace(place, playerId, player) {
      const element = document.createElement('div');
      const name = document.createElement('p');
      const score = document.createElement('p');
      const step = document.createElement('div');
      const gamesWon = player?.gamesWon ?? 0;

      element.className = `podium-place podium-place-${place}`;
      name.className = 'podium-name';
      name.textContent = playerId;
      score.className = 'podium-score';
      score.textContent = `${gamesWon} ${gamesWon === 1 ? 'win' : 'wins'}`;
      step.className = 'podium-step';
      step.textContent = `${place}º`;

      element.append(name, score, step);

      return element;
    }

    return {
      draw,
    };
  })();
})(window);
