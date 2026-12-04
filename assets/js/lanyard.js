/**
 * Real-time Discord Presence Engine via Lanyard WebSocket + REST Fallback
 * Features:
 * - Instant (<100ms) presence, status, custom status, and game updates
 * - Real-time Spotify progress bar with live MM:SS timestamps
 * - Auto-reconnect with exponential backoff
 */
(function () {
  'use strict';

  const USER_ID = '985537688159522847';
  const REST_URL = `https://api.lanyard.rest/v1/users/${USER_ID}`;
  const WS_URL = 'wss://api.lanyard.rest/socket';

  const STATUS_TEXT_MAP = {
    online: 'Online',
    idle: 'Idle',
    dnd: 'Do Not Disturb',
    offline: 'Offline'
  };

  document.addEventListener('DOMContentLoaded', () => {
    const avatar = document.getElementById('discord-avatar');
    const mainProfilePicture = document.getElementById('profile-picture');
    const username = document.getElementById('discord-username');
    const statusDot = document.getElementById('discord-status-dot');
    const statusText = document.getElementById('discord-status-text');

    const activityInfo = document.getElementById('discord-activity-info');
    const noActivity = document.getElementById('discord-no-activity');
    const activityName = document.getElementById('discord-activity-name');
    const activityDetails = document.getElementById('discord-activity-details');
    const activityState = document.getElementById('discord-activity-state');
    const albumArt = document.getElementById('discord-album-art');

    const syncIndicator = document.getElementById('discord-sync-indicator');
    const customStatusBubble = document.getElementById('custom-status-bubble');
    const customStatusEmoji = document.getElementById('custom-status-emoji');
    const customStatusText = document.getElementById('custom-status-text');

    const activityLargeText = document.getElementById('discord-activity-large-text');
    const activitySmallText = document.getElementById('discord-activity-small-text');
    const activityTime = document.getElementById('discord-activity-time');

    // Ensure Spotify progress bar exists inside .discord-activity-content
    let spotifyWrap = document.getElementById('spotify-progress-wrap');
    const activityContent = document.querySelector('.discord-activity-content');
    if (!spotifyWrap && activityContent) {
      spotifyWrap = document.createElement('div');
      spotifyWrap.id = 'spotify-progress-wrap';
      spotifyWrap.className = 'spotify-progress-wrap';
      spotifyWrap.innerHTML = `
        <div class="spotify-bar-track">
          <div class="spotify-bar-fill" id="spotify-bar-fill"></div>
        </div>
        <div class="spotify-bar-times">
          <span id="spotify-time-cur">0:00</span>
          <span id="spotify-time-end">0:00</span>
        </div>
      `;
      activityContent.appendChild(spotifyWrap);
    }
    const spotifyBarFill = document.getElementById('spotify-bar-fill');
    const spotifyTimeCur = document.getElementById('spotify-time-cur');
    const spotifyTimeEnd = document.getElementById('spotify-time-end');

    let activityTimerInterval = null;
    let spotifyTimerInterval = null;
    let lastAvatarUrl = '';

    function formatDurationMs(ms) {
      const totalSeconds = Math.max(0, Math.floor(ms / 1000));
      const h = Math.floor(totalSeconds / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const s = totalSeconds % 60;
      if (h > 0) {
        return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }
      return `${m}:${String(s).padStart(2, '0')}`;
    }

    function setText(el, value) {
      if (el) el.textContent = value || '';
    }

    function clearTimers() {
      if (activityTimerInterval) {
        clearInterval(activityTimerInterval);
        activityTimerInterval = null;
      }
      if (spotifyTimerInterval) {
        clearInterval(spotifyTimerInterval);
        spotifyTimerInterval = null;
      }
      if (spotifyWrap) spotifyWrap.classList.remove('active');
    }

    function showSyncIndicator() {
      if (syncIndicator) syncIndicator.classList.add('active');
    }

    function hideSyncIndicator() {
      if (syncIndicator) syncIndicator.classList.remove('active');
    }

    function showActivity() {
      if (activityInfo) activityInfo.classList.remove('hidden');
      if (noActivity) noActivity.classList.add('hidden');
    }

    function showNoActivity() {
      if (activityInfo) activityInfo.classList.add('hidden');
      if (noActivity) noActivity.classList.remove('hidden');
      clearTimers();
    }

    function clearAlbumArt() {
      if (!albumArt) return;
      albumArt.style.backgroundImage = '';
      albumArt.removeAttribute('data-image-source');
      albumArt.removeAttribute('data-tooltip');
      const activityBox = albumArt.closest('.discord-activity');
      if (activityBox) {
        activityBox.style.removeProperty('--activity-art');
        activityBox.classList.remove('has-art');
      }
      const smallArt = document.getElementById('discord-small-art');
      if (smallArt) {
        smallArt.style.display = 'none';
        smallArt.style.backgroundImage = '';
      }
    }

    function setAlbumArt(url, source = '', tooltipText = '') {
      if (!albumArt) return;
      if (!url) {
        clearAlbumArt();
        return;
      }
      const img = new Image();
      img.onload = () => {
        albumArt.style.backgroundImage = `url("${url}")`;
        if (source) albumArt.dataset.imageSource = source;
        else albumArt.removeAttribute('data-image-source');
        if (tooltipText) albumArt.setAttribute('data-tooltip', tooltipText);
        else albumArt.removeAttribute('data-tooltip');

        const activityBox = albumArt.closest('.discord-activity');
        if (activityBox) {
          activityBox.style.setProperty('--activity-art', `url("${url}")`);
          activityBox.classList.add('has-art');
        }
      };
      img.onerror = () => clearAlbumArt();
      img.src = url;
    }

    function setActivityTypeKicker(text, isSpotify = false) {
      document.querySelectorAll('[data-activity-type-label]').forEach((el) => {
        el.textContent = text;
        el.classList.toggle('is-spotify', isSpotify);
      });
    }

    function setStatus(status) {
      const safeStatus = status || 'offline';
      const statusTooltips = {
        online: 'Trực tuyến (Online)',
        idle: 'Treo máy (Idle)',
        dnd: 'Không làm phiền (Do Not Disturb)',
        offline: 'Ngoại tuyến (Offline)'
      };
      if (statusDot) {
        statusDot.className = `status-${safeStatus}`;
        statusDot.setAttribute('data-tooltip', statusTooltips[safeStatus] || safeStatus);
      }
      if (statusText) {
        statusText.textContent = STATUS_TEXT_MAP[safeStatus] || safeStatus;
      }
      document.querySelectorAll('[data-live-discord-status]').forEach((el) => {
        el.dataset.liveDiscordStatus = safeStatus;
        el.textContent = safeStatus.toUpperCase();
      });
    }

    function getDiscordAvatarUrl(discordUser) {
      if (!discordUser?.id || !discordUser?.avatar) return '';
      const ext = discordUser.avatar.startsWith('a_') ? 'gif' : 'png';
      return `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.${ext}?size=256`;
    }

    function updateAvatar(discordUser) {
      const avatarUrl = getDiscordAvatarUrl(discordUser);
      if (!avatarUrl || avatarUrl === lastAvatarUrl) return;
      lastAvatarUrl = avatarUrl;

      showSyncIndicator();
      if (avatar) avatar.src = avatarUrl;

      if (mainProfilePicture) {
        const img = new Image();
        img.onload = () => {
          mainProfilePicture.src = avatarUrl;
          setTimeout(hideSyncIndicator, 800);
        };
        img.onerror = () => hideSyncIndicator();
        img.src = avatarUrl;
      } else {
        hideSyncIndicator();
      }
    }

    function getAssetUrl(asset, applicationId) {
      if (!asset) return '';
      if (asset.startsWith('mp:')) return `https://media.discordapp.net/${asset.slice(3)}`;
      if (asset.startsWith('spotify:')) return `https://i.scdn.co/image/${asset.slice(8)}`;
      if (asset.startsWith('external/')) return `https://media.discordapp.net/${asset}`;
      if (asset.startsWith('https://') || asset.startsWith('http://')) return asset;
      if (applicationId) return `https://cdn.discordapp.com/app-assets/${applicationId}/${asset}.png`;
      return '';
    }

    function getBestDiscordImage(activity) {
      if (!activity) return '';
      if (activity.assets) {
        if (activity.assets.large_image) {
          return getAssetUrl(activity.assets.large_image, activity.application_id);
        }
        if (activity.assets.small_image) {
          return getAssetUrl(activity.assets.small_image, activity.application_id);
        }
      }
      if (activity.application_id) {
        return `https://dcdn.dstn.to/app-icons/${activity.application_id}`;
      }
      return '';
    }

    function getDisplayActivity(activities) {
      if (!Array.isArray(activities) || activities.length === 0) return null;
      return (
        activities.find((a) => a && a.type !== 4 && a.name !== 'Custom Status' && a.name !== 'Spotify') || null
      );
    }

    function renderSpotify(spotify) {
      if (!spotify?.track_id) return false;
      clearTimers();
      showActivity();
      setActivityTypeKicker('LISTENING TO SPOTIFY', true);

      const trackUrl = `https://open.spotify.com/track/${spotify.track_id}`;
      if (activityName) {
        activityName.innerHTML = `<i class="fa-brands fa-spotify" style="color:#1db954;margin-right:5px;"></i><a href="${trackUrl}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:none;font-family:inherit;font-size:inherit;margin:0;text-transform:none;">${spotify.song || 'Spotify'}</a>`;
      }
      setText(activityDetails, spotify.artist || '');
      setText(activityState, spotify.album ? `on ${spotify.album}` : '');
      if (activityLargeText) activityLargeText.innerHTML = '';
      if (activitySmallText) activitySmallText.innerHTML = '';
      if (activityTime) activityTime.innerHTML = '';

      const smallArt = document.getElementById('discord-small-art');
      if (smallArt) smallArt.style.display = 'none';

      if (spotify.album_art_url) setAlbumArt(spotify.album_art_url, 'spotify', spotify.album || 'Spotify');
      else clearAlbumArt();

      // Live Spotify Progress Bar
      if (spotifyWrap && spotify.timestamps?.start && spotify.timestamps?.end) {
        spotifyWrap.classList.add('active');
        const start = spotify.timestamps.start;
        const end = spotify.timestamps.end;
        const total = Math.max(1, end - start);

        const tickSpotify = () => {
          const elapsed = Math.min(total, Math.max(0, Date.now() - start));
          const pct = (elapsed / total) * 100;
          if (spotifyBarFill) spotifyBarFill.style.width = `${pct.toFixed(1)}%`;
          if (spotifyTimeCur) spotifyTimeCur.textContent = formatDurationMs(elapsed);
          if (spotifyTimeEnd) spotifyTimeEnd.textContent = formatDurationMs(total);
        };
        tickSpotify();
        spotifyTimerInterval = setInterval(tickSpotify, 500);
      }

      return true;
    }

    function renderActivity(activity) {
      if (!activity) return false;
      clearTimers();
      showActivity();

      const kickerByType = {
        0: 'PLAYING A GAME',
        1: 'LIVE STREAMING',
        2: 'LISTENING TO',
        3: 'WATCHING',
        5: 'COMPETING IN'
      };
      setActivityTypeKicker(kickerByType[activity.type] || 'ACTIVE SESSION', false);

      setText(activityName, activity.name || 'Unknown Activity');
      const detailsVal = activity.details || (!activity.state ? 'Active Desktop Session' : '');
      setText(activityDetails, detailsVal);
      setText(activityState, activity.state || '');

      if (activityLargeText) {
        activityLargeText.innerHTML = activity.assets?.large_text
          ? `<i class="fa-solid fa-circle-info" style="font-size: 11px; margin-right: 3px;"></i> ${activity.assets.large_text}`
          : '';
      }

      if (activitySmallText) {
        activitySmallText.innerHTML = activity.assets?.small_text
          ? `<i class="fa-solid fa-comment-dots" style="font-size: 11px; margin-right: 3px;"></i> ${activity.assets.small_text}`
          : '';
      }

      if (activityTime) {
        if (activity.timestamps?.start) {
          const startMs = activity.timestamps.start;
          const updateElapsed = () => {
            activityTime.innerHTML = `<i class="fa-solid fa-gamepad"></i> ${formatDurationMs(Date.now() - startMs)}`;
          };
          updateElapsed();
          activityTimerInterval = setInterval(updateElapsed, 1000);
        } else {
          activityTime.innerHTML = '';
        }
      }

      const imageUrl = getBestDiscordImage(activity);
      if (imageUrl) setAlbumArt(imageUrl, 'discord', activity.assets?.large_text || activity.name || '');
      else clearAlbumArt();

      // Render small corner badge if both large_image and small_image exist
      const smallArt = document.getElementById('discord-small-art');
      if (smallArt) {
        if (activity.assets?.large_image && activity.assets?.small_image) {
          const smallUrl = getAssetUrl(activity.assets.small_image, activity.application_id);
          if (smallUrl) {
            smallArt.style.backgroundImage = `url("${smallUrl}")`;
            smallArt.style.display = 'block';
            if (activity.assets.small_text) smallArt.setAttribute('data-tooltip', activity.assets.small_text);
          } else {
            smallArt.style.display = 'none';
          }
        } else {
          smallArt.style.display = 'none';
        }
      }

      return true;
    }

    function updateCustomStatus(discord) {
      if (!customStatusBubble) return;
      const activities = discord.activities || [];
      const customStatus = activities.find((a) => a.type === 4 || a.id === 'custom');

      if (customStatus && (customStatus.state || customStatus.emoji)) {
        if (customStatus.emoji?.id) {
          const ext = customStatus.emoji.animated ? 'gif' : 'png';
          if (customStatusEmoji) {
            customStatusEmoji.src = `https://cdn.discordapp.com/emojis/${customStatus.emoji.id}.${ext}`;
            customStatusEmoji.classList.remove('custom-status-hidden');
          }
        } else if (customStatusEmoji) {
          customStatusEmoji.classList.add('custom-status-hidden');
        }

        let text = customStatus.state || '';
        if (customStatus.emoji && !customStatus.emoji.id && customStatus.emoji.name) {
          text = `${customStatus.emoji.name} ${text}`.trim();
        }

        if (customStatusText) customStatusText.textContent = text;
        customStatusBubble.classList.remove('custom-status-hidden');
      } else {
        customStatusBubble.classList.add('custom-status-hidden');
      }
    }

    function applyPresenceData(discord) {
      if (!discord) return;

      if (discord.discord_user) {
        updateAvatar(discord.discord_user);
        setText(username, discord.discord_user.username || 'thuysmao');
      }

      setStatus(discord.discord_status);
      updateCustomStatus(discord);

      let rendered = false;

      if (discord.listening_to_spotify && discord.spotify) {
        rendered = renderSpotify(discord.spotify);
        if (window.footerMusicState) {
          window.footerMusicState.spotifyActive = true;
          window.footerMusicState.spotifyTitle = discord.spotify.song;
          window.footerMusicState.spotifyArtist = discord.spotify.artist;
          window.footerMusicState.spotifyCover = discord.spotify.album_art_url;
          window.footerMusicState.spotifyLink = `https://open.spotify.com/track/${discord.spotify.track_id}`;
          if (window.refreshFooterMusicDisplay) window.refreshFooterMusicDisplay();
        }
      } else if (window.footerMusicState) {
        window.footerMusicState.spotifyActive = false;
        if (window.refreshFooterMusicDisplay) window.refreshFooterMusicDisplay();
      }

      if (!rendered) {
        const activity = getDisplayActivity(discord.activities);
        rendered = renderActivity(activity);
      }

      if (!rendered) {
        clearAlbumArt();
        showNoActivity();
      }
    }

    // 1. Initial immediate REST fetch for zero-latency boot
    async function fetchInitialRest() {
      try {
        const res = await fetch(REST_URL, { cache: 'no-store' });
        const json = await res.json();
        if (json?.success && json.data) {
          applyPresenceData(json.data);
        }
      } catch (err) {
        console.warn('Lanyard REST fallback warning:', err);
      }
    }

    // 2. Real-time WebSocket Connection
    let ws = null;
    let heartbeatInterval = null;
    let reconnectDelay = 2000;

    function connectWebSocket() {
      try {
        ws = new WebSocket(WS_URL);
      } catch (e) {
        setTimeout(fetchInitialRest, 15000);
        return;
      }

      ws.addEventListener('message', (event) => {
        try {
          const msg = JSON.parse(event.data);
          // Op 1: Hello -> start heartbeat & send Subscribe
          if (msg.op === 1 && msg.d?.heartbeat_interval) {
            clearInterval(heartbeatInterval);
            heartbeatInterval = setInterval(() => {
              if (ws && ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ op: 3 }));
              }
            }, msg.d.heartbeat_interval);

            ws.send(
              JSON.stringify({
                op: 2,
                d: { subscribe_to_id: USER_ID }
              })
            );
            reconnectDelay = 2000;
          }
          // Op 0: Event (INIT_STATE or PRESENCE_UPDATE)
          else if (msg.op === 0 && msg.d) {
            applyPresenceData(msg.d);
          }
        } catch (err) {
          console.warn('Lanyard WS parse error:', err);
        }
      });

      ws.addEventListener('close', () => {
        clearInterval(heartbeatInterval);
        setTimeout(connectWebSocket, reconnectDelay);
        reconnectDelay = Math.min(reconnectDelay * 1.8, 30000);
      });

      ws.addEventListener('error', () => {
        try {
          ws.close();
        } catch (_) {}
      });
    }

    fetchInitialRest();
    connectWebSocket();
  });
})();
