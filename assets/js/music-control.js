/**
 * Wallpaper & Audio Player Controller + Interactive Vinyl Sync
 * - Smooth background wallpaper crossfade (H.png / H2.png)
 * - Synced Volume, Play/Pause, Track Shuffle, Interactive Seek Bar
 * - Clickable Vinyl Disc (#footer-vinyl & .vinyl-disc) to toggle Play/Pause
 */
(function () {
  'use strict';

  // Shared music state between Lanyard Spotify & Local Audio Player
  window.footerMusicState = window.footerMusicState || {
    spotifyActive: false,
    spotifyTitle: '',
    spotifyArtist: '',
    spotifyCover: '',
    spotifyLink: '',
    localActive: false,
    localTitle: '',
    localArtist: '',
    localCover: '',
    localLink: '',
    localPlaying: false
  };

  window.refreshFooterMusicDisplay = function () {
    const state = window.footerMusicState;
    let title = 'Not Playing';
    let artist = 'No audio active';
    let cover = '';
    let playing = false;
    let link = '';

    if (state.spotifyActive) {
      title = state.spotifyTitle;
      artist = `Spotify • ${state.spotifyArtist}`;
      cover = state.spotifyCover;
      playing = true;
      link = state.spotifyLink || '';
    } else if (state.localActive) {
      title = state.localTitle;
      artist = state.localArtist;
      cover = state.localCover;
      playing = state.localPlaying;
      link = state.localLink || '';
    }

    document.querySelectorAll('.vinyl-disc').forEach((vinyl) => {
      vinyl.classList.toggle('playing', Boolean(playing));
      const indicatorIcon = vinyl.querySelector('.vinyl-play-indicator i');
      if (indicatorIcon) {
        indicatorIcon.className = state.localPlaying ? 'fas fa-pause' : 'fas fa-play';
      }
    });

    document.querySelectorAll('.vinyl-center').forEach((center) => {
      if (cover) {
        center.style.backgroundImage = `url("${cover}")`;
        center.style.backgroundSize = 'cover';
      } else {
        center.style.backgroundImage = 'none';
      }
    });

    document.querySelectorAll('#footer-music-title, [data-music-title]').forEach((titleEl) => {
      if (link) {
        titleEl.innerHTML = `<a href="${link}" target="_blank" rel="noopener noreferrer" class="music-title-link">${title}</a>`;
      } else {
        titleEl.textContent = title;
      }
    });

    document.querySelectorAll('#footer-music-artist, [data-music-artist]').forEach((artistEl) => {
      artistEl.textContent = artist;
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    const DEFAULT_VOLUME = 0.2;
    let isPlaying = false;
    let isMuted = false;
    let previousVolume = DEFAULT_VOLUME;
    let currentTrackIndex = -1;

    const audio = document.getElementById('myAudio');
    if (!audio) return;

    const playPauseBtn = document.getElementById('playPauseBtn');
    const muteBtn = document.getElementById('muteBtn');
    const volumeSlider = document.getElementById('volumeSlider');
    const randomBtn = document.getElementById('randomBtn');
    const seekSlider = document.getElementById('music-seek-slider');
    const curTimeEl = document.getElementById('music-cur-time');
    const durTimeEl = document.getElementById('music-dur-time');

    const tracks = [
      {
        wallpaper: './assets/pfp/H.png',
        audio: './assets/music/Ariana Grande - bye [Altare Remix, slow].mp3',
        title: 'bye [Altare Remix, slow]',
        artist: 'Ariana Grande',
        cover: './assets/pfp/H.jpg',
        link: 'https://www.youtube.com/watch?v=agneRtEe-t8',
        weight: 50
      },
      {
        wallpaper: './assets/pfp/H2.png',
        audio: './assets/music/sonido original - Im What Remains.mp3',
        title: 'sonido original',
        artist: 'Im What Remains',
        cover: './assets/pfp/H2.jpg',
        link: 'https://www.tiktok.com/music/sonido-original-7457322053037869830',
        weight: 50
      }
    ];

    // Setup smooth wallpaper layer ONLY if #bg-wallpaper exists in HTML (OG Version only)
    function ensureWallpaperElement() {
      const wp = document.getElementById('bg-wallpaper');
      if (!wp) return null;

      if (!wp.dataset.wpReady) {
        Object.assign(wp.style, {
          position: 'fixed',
          inset: '0',
          width: '100vw',
          height: '100vh',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          zIndex: '-3',
          pointerEvents: 'none'
        });
        wp.dataset.wpReady = '1';
      }
      return wp;
    }

    function setWallpaperSmooth(src) {
      const wp = ensureWallpaperElement();
      if (!wp) return;

      const hasExistingBg = Boolean(wp.style.backgroundImage);

      if (!hasExistingBg) {
        wp.style.backgroundImage = `url("${src}")`;
        return;
      }

      const preloader = new Image();
      preloader.onload = () => {
        wp.style.opacity = '0.35';
        setTimeout(() => {
          wp.style.backgroundImage = `url("${src}")`;
          wp.style.opacity = '1';
        }, 140);
      };
      preloader.onerror = () => {
        wp.style.backgroundImage = `url("${src}")`;
      };
      preloader.src = src;
    }

    function formatTime(sec) {
      if (!Number.isFinite(sec) || sec < 0) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${String(s).padStart(2, '0')}`;
    }

    function updatePlayButton() {
      if (playPauseBtn) {
        const icon = playPauseBtn.querySelector('i');
        if (icon) icon.className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
      }
    }

    function updateMuteButton() {
      if (!muteBtn) return;
      const icon = muteBtn.querySelector('i');
      if (!icon) return;

      if (isMuted || audio.volume === 0) {
        icon.className = 'fas fa-volume-mute';
      } else if (audio.volume < 0.5) {
        icon.className = 'fas fa-volume-down';
      } else {
        icon.className = 'fas fa-volume-up';
      }
    }

    function syncLocalState(track, playing) {
      if (!track) return;
      window.footerMusicState.localActive = true;
      window.footerMusicState.localTitle = track.title;
      window.footerMusicState.localArtist = track.artist;
      window.footerMusicState.localCover = track.cover;
      window.footerMusicState.localPlaying = playing;
      window.footerMusicState.localLink = track.link || '';
      window.refreshFooterMusicDisplay();

      // Update local track labels inside main card if present
      document.querySelectorAll('[data-local-track-title]').forEach((el) => {
        el.textContent = track.title;
      });
      document.querySelectorAll('[data-local-track-artist]').forEach((el) => {
        el.textContent = track.artist;
      });
    }

    function pickWeightedRandomIndex() {
      if (tracks.length <= 1) return 0;
      let nextIdx;
      do {
        const totalWeight = tracks.reduce((sum, item) => sum + (item.weight || 1), 0);
        const rand = Math.random() * totalWeight;
        let cumulative = 0;
        nextIdx = tracks.length - 1;
        for (let i = 0; i < tracks.length; i++) {
          cumulative += tracks[i].weight || 1;
          if (rand <= cumulative) {
            nextIdx = i;
            break;
          }
        }
      } while (nextIdx === currentTrackIndex);
      return nextIdx;
    }

    function loadAndPlayTrack(autoPlay = true) {
      currentTrackIndex = pickWeightedRandomIndex();
      const track = tracks[currentTrackIndex];

      setWallpaperSmooth(track.wallpaper);
      audio.pause();
      audio.src = track.audio;
      audio.loop = true;
      audio.volume = isMuted ? 0 : (volumeSlider ? Number(volumeSlider.value) / 100 : DEFAULT_VOLUME);

      syncLocalState(track, false);

      if (autoPlay) {
        audio.play().catch((err) => console.warn('Autoplay deferred until interaction:', err));
      }

      if (randomBtn) {
        randomBtn.style.transform = 'scale(0.9)';
        setTimeout(() => {
          randomBtn.style.transform = '';
        }, 150);
      }
    }

    function togglePlayPause(fromVinyl = false) {
      if (!audio.src) {
        loadAndPlayTrack(true);
        return;
      }

      if (!audio.paused) {
        audio.pause();
        if (fromVinyl && window.showToast) {
          window.showToast('Đã tạm dừng nhạc nền', 'fa-solid fa-pause');
        }
      } else {
        audio.play().then(() => {
          if (fromVinyl && window.showToast) {
            const t = tracks[currentTrackIndex];
            window.showToast(`Đang phát: ${t ? t.title : 'Music'}`, 'fa-solid fa-compact-disc');
          }
        }).catch((err) => console.warn('Audio play failed:', err));
      }
    }

    // Bind Controls
    if (playPauseBtn) {
      playPauseBtn.addEventListener('click', () => togglePlayPause(false));
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        if (isMuted) {
          audio.volume = previousVolume || DEFAULT_VOLUME;
          if (volumeSlider) volumeSlider.value = Math.round(audio.volume * 100);
          isMuted = false;
        } else {
          previousVolume = audio.volume > 0 ? audio.volume : DEFAULT_VOLUME;
          audio.volume = 0;
          if (volumeSlider) volumeSlider.value = 0;
          isMuted = true;
        }
        updateMuteButton();
      });
    }

    if (volumeSlider) {
      volumeSlider.value = Math.round(DEFAULT_VOLUME * 100);
      volumeSlider.addEventListener('input', function () {
        const vol = Number(this.value) / 100;
        audio.volume = vol;
        isMuted = vol === 0;
        if (!isMuted) previousVolume = vol;
        updateMuteButton();
      });
    }

    if (randomBtn) {
      randomBtn.addEventListener('click', (e) => {
        e.preventDefault();
        loadAndPlayTrack(true);
      });
    }

    // Interactive Seek Bar
    if (seekSlider) {
      seekSlider.addEventListener('input', function () {
        if (audio.duration && Number.isFinite(audio.duration)) {
          audio.currentTime = (Number(this.value) / 100) * audio.duration;
        }
      });
    }

    audio.addEventListener('timeupdate', () => {
      if (!audio.duration || !Number.isFinite(audio.duration)) return;
      const pct = (audio.currentTime / audio.duration) * 100;
      if (seekSlider) seekSlider.value = pct;
      if (curTimeEl) curTimeEl.textContent = formatTime(audio.currentTime);
      if (durTimeEl) durTimeEl.textContent = formatTime(audio.duration);
    });

    audio.addEventListener('loadedmetadata', () => {
      if (durTimeEl && Number.isFinite(audio.duration)) {
        durTimeEl.textContent = formatTime(audio.duration);
      }
    });

    audio.addEventListener('play', () => {
      isPlaying = true;
      updatePlayButton();
      syncLocalState(tracks[currentTrackIndex], true);
    });

    audio.addEventListener('pause', () => {
      isPlaying = false;
      updatePlayButton();
      syncLocalState(tracks[currentTrackIndex], false);
    });

    // Interactive Vinyl Discs (Click to Play/Pause + Hover Overlay + Tooltip)
    document.querySelectorAll('.vinyl-disc').forEach((vinyl) => {
      if (!vinyl.getAttribute('data-tooltip')) {
        vinyl.setAttribute('data-tooltip', 'Click đĩa than để Phát / Tạm dừng nhạc');
      }
      if (!vinyl.querySelector('.vinyl-play-indicator')) {
        const overlay = document.createElement('div');
        overlay.className = 'vinyl-play-indicator';
        overlay.innerHTML = '<i class="fas fa-play"></i>';
        vinyl.appendChild(overlay);
      }
      vinyl.addEventListener('click', () => togglePlayPause(true));
    });

    // Initialize default volume & preload wallpaper immediately so there's no black gap
    audio.volume = DEFAULT_VOLUME;
    loadAndPlayTrack(false);
    updatePlayButton();
    updateMuteButton();

    window.startMusicWithRandom = function () {
      if (!audio.src) {
        loadAndPlayTrack(true);
      } else if (audio.paused) {
        audio.play().catch((err) => console.warn('Audio play deferred:', err));
      }
    };

    window.toggleSiteMusic = togglePlayPause;
  });
})();
