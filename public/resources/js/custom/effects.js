/**
 * Psychedelic effect: alarm music, flashing colors, flying streaks and dancing GIFs
 *
 * @param {Window} window The browser window
 */
((window) => {
  const rainbow = ['#e81416', '#ffa500', '#faeb36', '#79c314', '#487de7', '#4b369d', '#70369d'];
  const alarmGifs = ['he-man-dancing.gif', 'he-man-yeah.gif', 'skeletor-angry.gif'];
  const alarmGifLoops = 3;
  const alarmGifHeight = 200;
  const alarmGifTimers = new Set();
  const visualsDelay = 1300;
  let alarmGifsLoading;
  let streakSpawner;
  let visualsTimeout;

  App.Effects = (() => {
    /**
     * Starts the effect: the music right away and the visuals when the music kicks in
     *
     * @public
     * @author mauricio.araldi
     * @since 0.10.0
     */
    function start() {
      stop();
      document.querySelector('#alarm-clock-sound').play();

      visualsTimeout = setTimeout(() => {
        document.body.classList.add('alarm-playing');
        startAlarmStreaks();
      }, visualsDelay);
    }

    /**
     * Stops the music and removes all the visuals
     *
     * @public
     * @author mauricio.araldi
     * @since 0.10.0
     */
    function stop() {
      const sound = document.querySelector('#alarm-clock-sound');

      clearTimeout(visualsTimeout);
      sound.pause();
      sound.currentTime = 0;
      document.body.classList.remove('alarm-playing');
      stopAlarmStreaks();
    }

    /**
     * Starts sending colored streaks flying across the screen
     *
     * @private
     * @author mauricio.araldi
     * @since 0.10.0
     */
    function startAlarmStreaks() {
      const container = document.createElement('div');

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
      const streak = document.createElement('div');
      const random = (min, max) => {
        const distance = Math.random() * (max - min);

        return min + distance;
      };

      streak.className = 'alarm-streak';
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
      const container = document.createElement('div');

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

      const image = document.createElement('img');
      const width = (gif.width / gif.height) * alarmGifHeight;
      const left = Math.random() * Math.max(0, window.innerWidth - width);
      const top = Math.random() * Math.max(0, window.innerHeight - alarmGifHeight);
      const url = URL.createObjectURL(gif.blob);

      image.className = 'alarm-gif';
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

    return {
      start,
      stop,
    };
  })();
})(window);
