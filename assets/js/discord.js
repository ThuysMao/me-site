/**
 * Discord Profile Metadata Loader:
 * - Avatar Decoration Frame & Animated Banner
 * - Dynamic Discord Nitro Profile Theme Colors
 * - Clan Tag & Badge (NTMG)
 * - Live Bio ("Tiểu sử"), Account Creation Date ("Gia Nhập Từ"), and Connected Accounts ("Kết Nối" w/ Steam stats)
 */
document.addEventListener('DOMContentLoaded', () => {
  const userId = '985537688159522847';
  const apiUrl = `https://dcdn.dstn.to/profile/${userId}`;

  const avatarFrame = document.getElementById('avatar-frame');

  // Inline SVGs for Dota 2 & Team Fortress 2 item badges (matching Discord's native profile UI)
  const DOTA2_BADGE_SVG = `<svg class="dc-game-item-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#ffffff"/><rect x="4.2" y="4.2" width="15.6" height="15.6" rx="3" fill="#b92b27"/><path d="M6.6 8.1L15.9 17.4L14.2 18.4L5.6 9.8Z" fill="#ffffff"/><polygon points="14.3,6.2 17.8,6.2 17.8,9.7" fill="#ffffff"/><polygon points="6.2,14.3 6.2,17.8 9.7,17.8" fill="#ffffff"/></svg>`;

  const TF2_BADGE_SVG = `<svg class="dc-game-item-icon" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="tf2DiscordGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f97316"/><stop offset="52%" stop-color="#ec4899"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs><circle cx="12" cy="12" r="10.5" fill="url(#tf2DiscordGrad)"/><rect x="10.6" y="1" width="2.8" height="22" fill="#141821"/><rect x="1" y="10.6" width="22" height="2.8" fill="#141821"/><circle cx="12" cy="12" r="3.6" fill="#141821"/></svg>`;

  const EXT_ARROW_SVG = `<svg class="dc-conn-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.8M11.5 4.5V10.2" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const LOCAL_BADGE_MAP = {
    premium_tenure_6_month_v2: './assets/badge/premium-tenure-6m-gold.png',
    guild_booster_lvl1: './assets/badge/guild-booster.png',
    streaming: './assets/badge/streaming.png',
    game_variety: './assets/badge/game-variety.png',
    game_time: './assets/badge/game-time.png',
    account_age: './assets/badge/account-age.png',
    hypesquad_house_2: './assets/badge/hypesquad-brilliance.png',
    quest_completed: './assets/badge/quest-completed.png',
    orb_profile_badge: './assets/badge/orb-profile-badge.png'
  };

  function getBadgeFallbackSrc(badgeId) {
    if (!badgeId) return '';
    if (LOCAL_BADGE_MAP[badgeId]) return LOCAL_BADGE_MAP[badgeId];
    if (badgeId.startsWith('premium_tenure')) return LOCAL_BADGE_MAP.premium_tenure_6_month_v2;
    if (badgeId.startsWith('guild_booster')) return LOCAL_BADGE_MAP.guild_booster_lvl1;
    return '';
  }

  function preloadImageUrl(url) {
    return new Promise((resolve) => {
      if (!url) {
        resolve(false);
        return;
      }
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
    });
  }

  async function renderDiscordBadges(badges) {
    const containers = document.querySelectorAll('.badges-container');
    if (!containers.length || !Array.isArray(badges) || badges.length === 0) return;

    const validBadges = badges.filter((b) => b && (b.icon || getBadgeFallbackSrc(b.id)));
    if (!validBadges.length) return;

    const resolved = await Promise.all(
      validBadges.map(async (b) => {
        const cdnUrl = b.icon ? `https://cdn.discordapp.com/badge-icons/${encodeURIComponent(b.icon)}.png` : '';
        const localFallback = getBadgeFallbackSrc(b.id);
        const label = b.description || b.id || 'Discord Badge';
        const cdnOk = await preloadImageUrl(cdnUrl);
        return {
          src: cdnOk ? cdnUrl : (localFallback || cdnUrl),
          fallback: localFallback,
          label
        };
      })
    );

    containers.forEach((container) => {
      const frag = document.createDocumentFragment();
      resolved.forEach((item) => {
        if (!item.src) return;
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.label;
        img.dataset.tooltip = item.label;
        img.loading = 'eager';
        img.decoding = 'async';
        if (item.fallback && item.fallback !== item.src) {
          img.addEventListener(
            'error',
            () => {
              img.src = item.fallback;
            },
            { once: true }
          );
        }
        frag.appendChild(img);
      });
      container.replaceChildren(frag);
    });
  }

  // Format Date -> "12 thg 6, 2022" (Discord Vietnamese style)
  function formatViShortDate(dateInput) {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getDate()} thg ${d.getMonth() + 1}, ${d.getFullYear()}`;
  }

  // Extract exact Discord account creation date from Snowflake ID
  function getJoinedDateFromSnowflake(snowflake) {
    try {
      const ms = Number(BigInt(snowflake) >> 22n) + 1420070400000;
      return formatViShortDate(new Date(ms));
    } catch (_) {
      return '12 thg 6, 2022';
    }
  }

  function getConnectionProviderMeta(acc) {
    const type = String(acc?.type || '').toLowerCase();
    const id = encodeURIComponent(acc?.id || '');
    const name = encodeURIComponent(acc?.name || '');

    switch (type) {
      case 'steam':
        return { icon: 'fa-brands fa-steam', lightBg: true, url: id ? `https://steamcommunity.com/profiles/${id}` : '' };
      case 'github':
        return { icon: 'fa-brands fa-github', lightBg: true, url: name ? `https://github.com/${name}` : '' };
      case 'spotify':
        return { icon: 'fa-brands fa-spotify', color: '#1ed760', url: id ? `https://open.spotify.com/user/${id}` : '' };
      case 'twitch':
        return { icon: 'fa-brands fa-twitch', color: '#9146ff', url: name ? `https://www.twitch.tv/${name}` : '' };
      case 'youtube':
        return { icon: 'fa-brands fa-youtube', color: '#ff0033', url: id ? `https://www.youtube.com/channel/${id}` : '' };
      case 'tiktok':
        return { icon: 'fa-brands fa-tiktok', lightBg: true, url: name ? `https://www.tiktok.com/@${name}` : '' };
      case 'twitter':
      case 'x':
        return { icon: 'fa-brands fa-x-twitter', lightBg: true, url: name ? `https://x.com/${name}` : '' };
      case 'reddit':
        return { icon: 'fa-brands fa-reddit-alien', color: '#ff4500', url: name ? `https://www.reddit.com/user/${name}` : '' };
      default:
        return { icon: 'fa-solid fa-link', lightBg: false, url: '' };
    }
  }

  function renderDiscordProfileDetails(data) {
    const bioEl = document.getElementById('discord-bio-text');
    const joinedEl = document.getElementById('discord-joined-date');
    const connListEl = document.getElementById('discord-connections-list');
    const connSectionEl = document.getElementById('discord-connections-section');

    // 1. Tiểu sử
    if (bioEl) {
      const rawBio = data?.user_profile?.bio ?? data?.user?.bio;
      if (typeof rawBio === 'string' && rawBio.trim().length > 0) {
        bioEl.textContent = rawBio.trim();
      }
    }

    // 2. Gia Nhập Từ
    if (joinedEl) {
      joinedEl.textContent = getJoinedDateFromSnowflake(data?.user?.id || userId);
    }

    // 3. Kết Nối (Connected Accounts)
    if (connListEl && Array.isArray(data?.connected_accounts)) {
      const connCountEl = document.getElementById('dc-conn-count');
      if (connCountEl) connCountEl.textContent = String(data.connected_accounts.length);

      if (data.connected_accounts.length === 0) {
        if (connSectionEl) connSectionEl.style.display = 'none';
        return;
      }
      if (connSectionEl) connSectionEl.style.display = '';

      connListEl.innerHTML = data.connected_accounts
        .map((acc) => {
          const provider = getConnectionProviderMeta(acc);
          const meta = acc.metadata || {};
          const createdStr = meta.created_at ? formatViShortDate(meta.created_at) : '';

          const toValidCount = (val) => {
            if (val === undefined || val === null || val === '') return null;
            const num = Number(val);
            return Number.isFinite(num) && num >= 0 ? num : null;
          };

          const statsParts = [];
          const gameCount = toValidCount(meta.game_count);
          const dotaCount = toValidCount(meta.item_count_dota2);
          const tf2Count = toValidCount(meta.item_count_tf2);

          if (gameCount !== null) {
            statsParts.push(`<span class="dc-conn-stat"><strong>${gameCount}</strong> trò chơi</span>`);
          }
          if (dotaCount !== null) {
            statsParts.push(
              `<span class="dc-conn-stat">${DOTA2_BADGE_SVG}<strong>${dotaCount}</strong> vật phẩm</span>`
            );
          }
          if (tf2Count !== null) {
            statsParts.push(
              `<span class="dc-conn-stat">${TF2_BADGE_SVG}<strong>${tf2Count}</strong> vật phẩm</span>`
            );
          }

          const iconStyle = provider.color ? `style="color:${provider.color}"` : '';
          const badgeClass = provider.lightBg ? 'dc-conn-platform light-badge' : 'dc-conn-platform';
          const nameMarkup = provider.url
            ? `<a href="${provider.url}" target="_blank" rel="noopener noreferrer" class="dc-conn-name">${escapeHtml(acc.name)}${EXT_ARROW_SVG}</a>`
            : `<span class="dc-conn-name">${escapeHtml(acc.name)}</span>`;

          return `
            <div class="dc-conn-item">
              <div class="dc-conn-head">
                <span class="${badgeClass}" ${iconStyle}><i class="${provider.icon}"></i></span>
                <div class="dc-conn-title-col">
                  ${nameMarkup}
                  ${createdStr ? `<span class="dc-conn-sub">Thành viên từ năm ${escapeHtml(createdStr)}</span>` : ''}
                </div>
              </div>
              ${statsParts.length ? `<div class="dc-conn-stats">${statsParts.join('')}</div>` : ''}
            </div>
          `;
        })
        .join('');
    }
  }

  const renderClan = (clanData) => {
    const nameWrapper = document.querySelector('.discord-name-wrapper');
    if (!nameWrapper) return;

    let clanContainer = document.getElementById('discord-clan-container');
    if (!clanContainer) {
      clanContainer = document.createElement('div');
      clanContainer.id = 'discord-clan-container';
      clanContainer.setAttribute('data-tooltip', 'Tham gia Discord Clan: Nhà Trẻ Mèo Giặt');
      nameWrapper.appendChild(clanContainer);
    }

    if (clanData.badge && !document.getElementById('discord-clan-badge')) {
      const badgeImg = document.createElement('img');
      badgeImg.id = 'discord-clan-badge';
      badgeImg.className = 'badge';
      badgeImg.src = `https://cdn.discordapp.com/clan-badges/${clanData.identity_guild_id}/${clanData.badge}.png`;
      badgeImg.alt = 'Clan Badge';
      clanContainer.appendChild(badgeImg);
    }

    if (clanData.tag && !document.getElementById('discord-clan-tag')) {
      const tagSpan = document.createElement('span');
      tagSpan.id = 'discord-clan-tag';
      tagSpan.className = 'tagText';
      tagSpan.textContent = clanData.tag;
      clanContainer.appendChild(tagSpan);
    }
  };

  // Set joined date immediately from Snowflake so there's zero wait
  const initialJoinedEl = document.getElementById('discord-joined-date');
  if (initialJoinedEl) {
    initialJoinedEl.textContent = getJoinedDateFromSnowflake(userId);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 🎮 DISCORD GAME WIDGETS SHELF & SEGMENTED TAB SWITCHER (Bento)
  // ═══════════════════════════════════════════════════════════════════════
  const KNOWN_DISCORD_GAMES = {
    '1158877933042143272': {
      id: '1158877933042143272',
      name: 'Counter-Strike 2',
      iconUrl: 'https://cdn.discordapp.com/app-icons/1158877933042143272/558f5a26ecb3b17c3dea3d15c1df537a.png?size=256',
      coverUrl: 'https://cdn.discordapp.com/app-assets/1158877933042143272/694f0b895f21566723671fa6219c1001.png?size=512'
    },
    '1402418696126992445': {
      id: '1402418696126992445',
      name: 'League of Legends',
      iconUrl: 'https://cdn.discordapp.com/app-icons/1402418696126992445/bbf8d5494cfb622e452facb7941b2ead.png?size=256',
      coverUrl: ''
    },
    '1437509662303059998': {
      id: '1437509662303059998',
      name: 'Where Winds Meet',
      iconUrl: 'https://cdn.discordapp.com/app-icons/1437509662303059998/54b48542501564ce5e9837f7fa3171a5.png?size=256',
      coverUrl: ''
    },
    '1129504189991624774': {
      id: '1129504189991624774',
      name: 'Back 4 Blood',
      iconUrl: 'https://cdn.discordapp.com/app-icons/1129504189991624774/a44b81baf894f8bda06f2cc777cec0e8.png?size=256',
      coverUrl: ''
    }
  };

  const DEFAULT_DISCORD_WIDGETS = [
    {
      data: {
        type: 'favorite_games',
        games: [{ game_id: '1158877933042143272', comment: 'Game rac', tags: ['better_than_you'] }]
      }
    },
    {
      data: {
        type: 'current_games',
        games: [
          { game_id: '1402418696126992445', comment: null, tags: [] },
          { game_id: '1437509662303059998', comment: null, tags: [] },
          { game_id: '1129504189991624774', comment: null, tags: [] }
        ]
      }
    }
  ];

  const GAME_TAG_LABELS = {
    better_than_you: 'Better Than You',
    tryhard: 'Tryhard',
    casual: 'Casual',
    completionist: '100% Clear',
    carry: 'Hard Carry'
  };

  function formatGameTag(tag) {
    if (!tag) return '';
    if (GAME_TAG_LABELS[tag]) return GAME_TAG_LABELS[tag];
    return String(tag)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (m) => m.toUpperCase());
  }

  document.querySelectorAll('[data-dc-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tabName = btn.getAttribute('data-dc-tab');
      const isGames = tabName === 'games';
      document.querySelectorAll('[data-dc-tab]').forEach((b) => {
        const active = b.getAttribute('data-dc-tab') === tabName;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      document.getElementById('discord-connections-section')?.classList.toggle('dc-tab-hidden', isGames);
      document.getElementById('discord-games-section')?.classList.toggle('dc-tab-hidden', !isGames);
      const scroller = document.getElementById('dc-profile-scroll');
      if (scroller) scroller.scrollTop = 0;
    });
  });

  async function resolveDiscordGameMeta(gameId) {
    const id = String(gameId);
    if (KNOWN_DISCORD_GAMES[id]) return KNOWN_DISCORD_GAMES[id];

    const cacheKey = `tm-dc-app-${id}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch (_) {}

    try {
      const res = await fetch(`https://discord.com/api/v9/applications/${encodeURIComponent(id)}/rpc`);
      if (!res.ok) throw new Error('RPC failed');
      const app = await res.json();
      const resolved = {
        id,
        name: app.name || 'Discord Game',
        iconUrl: app.icon
          ? `https://cdn.discordapp.com/app-icons/${id}/${app.icon}.png?size=256`
          : './assets/pfp/maomao.jpg',
        coverUrl: app.cover_image
          ? `https://cdn.discordapp.com/app-assets/${id}/${app.cover_image}.png?size=512`
          : ''
      };
      KNOWN_DISCORD_GAMES[id] = resolved;
      try {
        localStorage.setItem(cacheKey, JSON.stringify(resolved));
      } catch (_) {}
      return resolved;
    } catch (_) {
      return { id, name: 'Game #' + id.slice(-4), iconUrl: './assets/pfp/maomao.jpg', coverUrl: '' };
    }
  }

  async function renderDiscordWidgetsShelf(widgets) {
    const shelfEl = document.getElementById('discord-games-shelf');
    const countEl = document.getElementById('dc-games-count');
    if (!shelfEl || !Array.isArray(widgets)) return;

    const favBlock = widgets.find((w) => w?.data?.type === 'favorite_games');
    const curBlock = widgets.find((w) => w?.data?.type === 'current_games');
    const favGames = Array.isArray(favBlock?.data?.games) ? favBlock.data.games : [];
    const curGames = Array.isArray(curBlock?.data?.games) ? curBlock.data.games : [];

    if (countEl) countEl.textContent = String(favGames.length + curGames.length);

    const allIds = [...new Set([...favGames, ...curGames].map((g) => g.game_id).filter(Boolean))];
    const metaEntries = await Promise.all(allIds.map(async (id) => [String(id), await resolveDiscordGameMeta(id)]));
    const metaMap = Object.fromEntries(metaEntries);

    let html = '';
    if (favGames.length > 0) {
      const fav = favGames[0];
      const meta = metaMap[String(fav.game_id)] || { name: 'Favorite Game', iconUrl: '', coverUrl: '' };
      const tagBadge =
        Array.isArray(fav.tags) && fav.tags.length > 0
          ? `<span class="dc-fav-tag">${escapeHtml(formatGameTag(fav.tags[0]))}</span>`
          : '';

      html += `
        <div class="dc-fav-game-card">
          ${meta.coverUrl ? `<div class="dc-fav-game-bg" style="background-image:url('${escapeHtml(meta.coverUrl)}')"></div>` : ''}
          <div class="dc-fav-top">
            <img class="dc-game-icon" src="${escapeHtml(meta.iconUrl)}" alt="${escapeHtml(meta.name)}">
            <div class="dc-fav-meta">
              <div class="dc-fav-kicker-row">
                <span class="dc-fav-pill"><i class="fa-solid fa-crown"></i> Game Tủ</span>
                ${tagBadge}
              </div>
              <div class="dc-game-title">${escapeHtml(meta.name)}</div>
            </div>
          </div>
          ${fav.comment ? `<p class="dc-fav-quote">“${escapeHtml(fav.comment)}”</p>` : ''}
        </div>
      `;
    }

    if (curGames.length > 0) {
      html += `<span class="dc-cur-games-label">Đang cày gần đây (${curGames.length})</span>`;
      html += `<div class="dc-cur-games-grid">`;
      curGames.forEach((g) => {
        const meta = metaMap[String(g.game_id)] || { name: 'Game', iconUrl: '' };
        html += `
          <div class="dc-cur-game-chip" data-tooltip="${escapeHtml(meta.name)}">
            <img src="${escapeHtml(meta.iconUrl)}" alt="${escapeHtml(meta.name)}">
            <span>${escapeHtml(meta.name)}</span>
          </div>
        `;
      });
      html += `</div>`;
    }

    shelfEl.innerHTML = html;
  }

  if (document.getElementById('discord-games-shelf')) {
    renderDiscordWidgetsShelf(DEFAULT_DISCORD_WIDGETS);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // ✨ DISCORD ANIMATED PROFILE EFFECT ENGINE (OG Version & Bento)
  // ═══════════════════════════════════════════════════════════════════════
  const LOCAL_PROFILE_EFFECTS = {
    '1459194821641240659': [
      './assets/pfp/pe-1459194821641240659-0.png',
      './assets/pfp/pe-1459194821641240659-1.png'
    ]
  };

  function parseApngTiming(buffer) {
    try {
      const view = new DataView(buffer);
      let pos = 8;
      let plays = 0;
      let durationMs = 0;
      while (pos + 12 <= view.byteLength) {
        const len = view.getUint32(pos, false);
        const c0 = view.getUint8(pos + 4);
        const c1 = view.getUint8(pos + 5);
        const c2 = view.getUint8(pos + 6);
        const c3 = view.getUint8(pos + 7);
        // 'acTL' = 0x61, 0x63, 0x54, 0x4c
        if (c0 === 0x61 && c1 === 0x63 && c2 === 0x54 && c3 === 0x4c && pos + 16 <= view.byteLength) {
          plays = view.getUint32(pos + 12, false);
        }
        // 'fcTL' = 0x66, 0x63, 0x54, 0x4c
        else if (c0 === 0x66 && c1 === 0x63 && c2 === 0x54 && c3 === 0x4c && pos + 32 <= view.byteLength) {
          const delayNum = view.getUint16(pos + 28, false);
          const delayDen = view.getUint16(pos + 30, false) || 100;
          durationMs += (delayNum / delayDen) * 1000;
        }
        pos += 12 + len;
      }
      return { plays, durationMs: Math.round(durationMs) || 3000 };
    } catch (_) {
      return { plays: 0, durationMs: 3000 };
    }
  }

  async function resolveProfileEffectUrls(skuId) {
    if (!skuId) return [];
    const key = String(skuId);
    if (LOCAL_PROFILE_EFFECTS[key]) {
      return LOCAL_PROFILE_EFFECTS[key];
    }

    const cacheKey = `tm-pe-urls-${key}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}

    try {
      const treeRes = await fetch(
        'https://api.github.com/repos/JulesZYTB/discord-collectibles-downloader/git/trees/main?recursive=1'
      );
      if (!treeRes.ok) return [];
      const treeJson = await treeRes.json();
      const needle = `_${key}_`;
      const matches = (treeJson.tree || [])
        .filter(
          (node) =>
            node.type === 'blob' &&
            node.path.startsWith('discord_collectibles/Profile_Effects/') &&
            node.path.includes('/Animated/') &&
            node.path.includes(needle) &&
            node.path.endsWith('.png')
        )
        .map((node) => node.path)
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

      if (matches.length > 0) {
        const urls = matches.map(
          (p) =>
            `https://cdn.jsdelivr.net/gh/JulesZYTB/discord-collectibles-downloader@main/${p
              .split('/')
              .map(encodeURIComponent)
              .join('/')}`
        );
        try {
          localStorage.setItem(cacheKey, JSON.stringify(urls));
        } catch (_) {}
        return urls;
      }
    } catch (_) {}
    return [];
  }

  async function mountDiscordProfileEffect(skuId) {
    const container = document.getElementById('discord-profile-effect');
    if (!container) return;

    if (!skuId) {
      container.innerHTML = '';
      return;
    }

    const urls = await resolveProfileEffectUrls(skuId);
    if (!urls.length) return;

    // Preload APNG binaries so playback starts at Frame 0 right when the profile card is visible
    const layers = await Promise.all(
      urls.map(async (url, idx) => {
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error('fetch failed');
          const buf = await res.arrayBuffer();
          const timing = parseApngTiming(buf);
          const blob = new Blob([buf], { type: 'image/png' });
          return { blob, url, idx, plays: timing.plays, durationMs: timing.durationMs };
        } catch (_) {
          return { blob: null, url, idx, plays: idx === 0 && urls.length > 1 ? 1 : 0, durationMs: 3000 };
        }
      })
    );

    const playSequence = () => {
      container.innerHTML = '';
      const activeObjectUrls = [];

      const createLayerImg = (layer) => {
        const img = document.createElement('img');
        img.className = 'dc-pe-layer';
        img.alt = '';
        img.decoding = 'async';
        if (layer.blob) {
          const objUrl = URL.createObjectURL(layer.blob);
          activeObjectUrls.push(objUrl);
          img.src = objUrl;
        } else {
          img.src = layer.url;
        }
        return img;
      };

      const introLayers = layers.filter((l) => l.plays === 1);
      const loopLayers = layers.filter((l) => l.plays !== 1);

      if (introLayers.length > 0 && loopLayers.length > 0) {
        let maxIntroMs = 0;
        introLayers.forEach((layer) => {
          maxIntroMs = Math.max(maxIntroMs, layer.durationMs || 3000);
          const img = createLayerImg(layer);
          container.appendChild(img);
          setTimeout(() => {
            img.remove();
          }, (layer.durationMs || 3000) + 180);
        });

        // Start infinite idle loop smoothly right before intro burst finishes
        setTimeout(() => {
          loopLayers.forEach((layer) => {
            const img = createLayerImg(layer);
            container.appendChild(img);
          });
        }, Math.max(0, maxIntroMs - 120));
      } else {
        layers.forEach((layer) => {
          container.appendChild(createLayerImg(layer));
        });
      }

      window.addEventListener(
        'beforeunload',
        () => {
          activeObjectUrls.forEach((u) => URL.revokeObjectURL(u));
        },
        { once: true }
      );
    };

    // Wait until intro overlay finishes so user sees the 3s entrance burst from Frame 0
    if (document.body.classList.contains('site-revealed')) {
      playSequence();
    } else {
      window.addEventListener('terminalDone', playSequence, { once: true });
    }
  }

  fetch(apiUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      // 1. Avatar Decoration Frame
      const asset = data?.user?.avatar_decoration_data?.asset;
      if (asset && avatarFrame) {
        avatarFrame.src = `https://cdn.discordapp.com/avatar-decoration-presets/${asset}.png`;
        avatarFrame.style.display = 'block';
      } else if (avatarFrame) {
        avatarFrame.style.display = 'none';
      }

      // 2. Profile Banner
      const profileBanner = document.getElementById('profile-banner');
      if (profileBanner && data?.user) {
        if (data.user.banner) {
          const ext = data.user.banner.startsWith('a_') ? 'gif' : 'png';
          profileBanner.style.backgroundImage = `url('https://cdn.discordapp.com/banners/${data.user.id}/${data.user.banner}.${ext}?size=600')`;
        } else {
          profileBanner.style.backgroundImage = `url('./assets/pfp/stupidcat.png')`;
        }
      }

      // 3. Dynamic Discord Nitro Profile Theme Colors
      if (data?.user) {
        let color1 = null;
        let color2 = null;

        if (data.user_profile?.theme_colors?.length >= 2) {
          color1 = '#' + data.user_profile.theme_colors[0].toString(16).padStart(6, '0');
          color2 = '#' + data.user_profile.theme_colors[1].toString(16).padStart(6, '0');
        } else if (data.user.banner_color) {
          color1 = data.user.banner_color;
          color2 = data.user.banner_color;
        } else if (data.user.accent_color) {
          color1 = '#' + data.user.accent_color.toString(16).padStart(6, '0');
          color2 = color1;
        }

        if (color1 && color2) {
          const hexToRgb = (hex) => {
            const clean = hex.replace('#', '');
            if (clean.length !== 6) return '18, 22, 28';
            return `${parseInt(clean.slice(0, 2), 16)}, ${parseInt(clean.slice(2, 4), 16)}, ${parseInt(clean.slice(4, 6), 16)}`;
          };
          const rgb1 = hexToRgb(color1);
          const rgb2 = hexToRgb(color2);

          const blurredBox = document.getElementById('blurred-box');
          if (blurredBox && !blurredBox.hasAttribute('data-lock-theme')) {
            blurredBox.style.setProperty('--discord-rgb1', rgb1);
            blurredBox.style.setProperty('--discord-rgb2', rgb2);
          }

          const profileDetailsBox = document.getElementById('discord-profile-details');
          if (profileDetailsBox) {
            profileDetailsBox.style.setProperty('--discord-rgb1', rgb1);
            profileDetailsBox.style.setProperty('--discord-rgb2', rgb2);
          }
        }
      }

      // 4. Clan Tag & Badge
      let clanObj = null;
      if (data?.user?.clan?.identity_enabled) clanObj = data.user.clan;
      else if (data?.user?.primary_guild?.identity_enabled) clanObj = data.user.primary_guild;

      renderClan(
        clanObj || {
          tag: 'NTMG',
          badge: '8a5c2be906d98f1b64f87d1f30051bb9',
          identity_guild_id: '1264970685214883950'
        }
      );

      // 4.5. Live Discord Profile Badges
      if (Array.isArray(data?.badges) && data.badges.length > 0) {
        renderDiscordBadges(data.badges);
      }

      // 5. Bio, Joined Date & Connected Accounts
      renderDiscordProfileDetails(data);

      // 6. Discord Animated Nameplate & Game Widgets Shelf (Bento)
      const npAsset = data?.user?.collectibles?.nameplate?.asset;
      const npVideo = document.getElementById('dc-nameplate-video');
      if (npAsset && npVideo) {
        const base = `https://cdn.discordapp.com/assets/collectibles/${npAsset}`;
        const nextWebm = `${base}asset.webm`;
        const nextPoster = `${base}static.png`;
        if (npVideo.getAttribute('src') !== nextWebm) {
          npVideo.poster = nextPoster;
          npVideo.src = nextWebm;
        }
        npVideo.play().catch(() => {});
      }

      if (Array.isArray(data?.widgets) && data.widgets.length > 0) {
        renderDiscordWidgetsShelf(data.widgets);
      }

      // 7. Discord Animated Profile Effect (OG Version & Bento)
      const effectSkuId = data?.user_profile?.profile_effect?.sku_id || null;
      mountDiscordProfileEffect(effectSkuId);
    })
    .catch(() => {
      const profileBanner = document.getElementById('profile-banner');
      if (profileBanner && !profileBanner.style.backgroundImage) {
        profileBanner.style.backgroundImage = `url('./assets/pfp/stupidcat.png')`;
      }
      renderClan({
        tag: 'NTMG',
        badge: '8a5c2be906d98f1b64f87d1f30051bb9',
        identity_guild_id: '1264970685214883950'
      });
      mountDiscordProfileEffect('1459194821641240659');
    });
});
