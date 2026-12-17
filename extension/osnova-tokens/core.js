/* Shared by the isolated content script and the extension panel. */
globalThis.OsnovaTokens = {
  backgroundCSS(theme, changes) {
    if (!/^[\w-]+$/.test(theme)) throw new Error('Некорректное имя темы');
    return ['light', 'dark'].map(mode => {
      const value = changes[mode]?.['--theme-color-background'];
      if (!value || !/^(?:radial|linear)-gradient\(/.test(value)) return '';
      if (!this.validate('--theme-color-background', value)) throw new Error('Некорректный фон');
      const solid = value.match(/#[a-f\d]{6}\s*$/i)?.[0]?.trim();
      if (!solid) throw new Error('У градиента фона должна быть сплошная подложка');
      const scope = `:root:root:root[data-theme="${theme}"][data-color-mode="${mode}"]`;
      // Keep root aliases and all descendants color-valued; only body gets the image.
      return `${scope} { --theme-color-background: ${solid} !important; }\n` +
        `${scope} body { --theme-color-background: ${value} !important; background: var(--theme-color-background) !important; background-attachment: fixed !important; }\n` +
        `${scope} body > * { --theme-color-background: ${solid} !important; }`;
    }).filter(Boolean).join('\n');
  },
  headerCSS(theme, changes) {
    if (!/^[\w-]+$/.test(theme)) throw new Error('Некорректное имя темы');
    return ['light', 'dark'].filter(mode => Object.hasOwn(changes[mode] || {}, '--theme-color-header-icon')).map(mode =>
      `:root[data-theme="${theme}"][data-color-mode="${mode}"] .header :is(.header__logo, .header__back-button, .quick-search-button, .bell__button, .account-button__inner > .icon) { color: var(--theme-color-header-icon, var(--theme-color-text-primary)) !important; }`
    ).join('\n');
  },
  key(origin, theme) { return `osnova-tokens:v1:${origin}:${theme}`; },
  diff(base, edits) {
    return Object.fromEntries(Object.entries(edits || {}).filter(([name, value]) =>
      Object.hasOwn(base, name) && value.trim() !== base[name].trim()));
  },
  validate(name, value) {
    if (/^--theme-gradient-marketplace-banner-(blue|orange)$/.test(name) && value === '') return true;
    if (name === '--theme-image-pattern' && typeof value === 'string' && (/^url\("data:image\/(?:svg\+xml|png|jpeg|webp);base64,[A-Za-z0-9+/=]+"\)$/.test(value) || /^url\("chrome-extension:\/\/[a-p]{32}\/patterns\/(?:gta|games|dtf|showcase-[a-z0-9-]+)\.svg"\)$/.test(value))) return value.length < 12000000;
    return /^--[a-zA-Z0-9_-]+$/.test(name) && typeof value === 'string' &&
      value.trim().length > 0 && !/[;{}<>]/.test(value) &&
      !/url\s*\(|@import|\/\*/i.test(value) && value.length <= 4000;
  },
  css(theme, changes) {
    if (!/^[\w-]+$/.test(theme)) throw new Error('Некорректное имя темы');
    const palette = ['light', 'dark'].map(mode => {
      const entries = Object.entries(changes[mode] || {});
      if (!entries.length) return '';
      return `:root[data-theme="${theme}"][data-color-mode="${mode}"] {\n` +
        entries.map(([name, value]) => {
          if (!this.validate(name, value)) throw new Error(`Некорректное значение ${name}`);
          return `  ${name}: ${value};`;
        }).join('\n') + '\n}';
    }).filter(Boolean).join('\n\n') + '\n';
    const background = this.backgroundCSS(theme, changes);
    return palette + (background ? '\n/* Osnova page background */\n' + background + '\n' : '');
  }
};
