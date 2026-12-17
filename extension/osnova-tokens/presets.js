globalThis.OsnovaPresets = {
  async ensure(storage, origin, getURL) {
    if (!['https://themes-gta.dtf.osnova.app', 'https://dtf.ru', 'https://vc.ru'].includes(origin)) throw new Error('Этот сайт не поддерживается');
    const libraryKey = `osnova-tokens:library:${origin}`;
    const stored = await storage.get(libraryKey);
    const library = { active: null, profiles: [], ...stored[libraryKey] };
    const updates = {};
    let changed = false;
    for (const profile of library.profiles) {
      if (profile.name === 'Моя тема' && profile.base !== 'classic') { profile.base = 'classic'; changed = true; }
    }
    for (const preset of OsnovaPresetPalettes) {
      const key = `osnova-tokens:v1:${origin}:${preset.id}`;
      const existing = await storage.get(key);
      const migratePalette = ['preset-dtf', 'preset-games'].includes(preset.id) && (existing[key]?.presetRevision || 0) < preset.revision;
      if (!existing[key] || migratePalette) {
        const palettes = {};
        for (const mode of ['light', 'dark']) palettes[mode] = Object.fromEntries(Object.entries(preset[mode]).map(([name, value]) =>
          [name, value.startsWith('@pattern:') ? `url("${getURL(`patterns/${value.slice(9)}.svg`)}")` : value]));
        const patternUI = { ...existing[key]?.patternUI };
        for (const mode of ['light', 'dark']) {
          if (existing[key]?.presetRevision >= 2 && preset.migrateModes && !preset.migrateModes.includes(mode)) {
            palettes[mode] = existing[key][mode];
          } else delete patternUI[mode];
        }
        updates[key] = { ...existing[key], ...palettes, enabled: existing[key]?.enabled !== false, patternUI, presetRevision: preset.revision };
      }
      // A supplied production reference bypasses every generated-color migration.
      if (preset.productionPalette) {
        if (!existing[key]?.productionPaletteRevision) {
          updates[key] = { ...existing[key], light: { ...preset.light }, dark: { ...preset.dark },
            enabled: existing[key]?.enabled !== false, patternUI: {}, productionPaletteRevision: 1,
            productionPaletteBackup: existing[key] ? { light: existing[key].light, dark: existing[key].dark, patternUI: existing[key].patternUI || {} } : null };
        }
        if (!library.profiles.some(item => item.id === preset.id)) {
          library.profiles.push({ id: preset.id, name: preset.name, base: preset.base });
          changed = true;
        }
        continue;
      }
      if (['preset-games', 'showcase-games'].includes(preset.id) && !existing[key]?.gamesSelectionRevision) {
        const updated = updates[key] || { ...existing[key] };
        const names = ['background-selected', 'background-selected-hover', 'background-highlight', 'filter-field-background-selected',
          'popover-item-background-selected', 'popover-item-background-selected-hover', 'button-subtle', 'button-subtle-hover', 'button-subtle-pressed',
          'button-transparent-hover', 'button-transparent-pressed', 'accent-subtle', 'accent-subtlest', 'accent-tint'].map(name => '--theme-color-' + name);
        updated.gamesSelectionBackup = Object.fromEntries(names.filter(name => Object.hasOwn(existing[key]?.dark || {}, name)).map(name => [name, existing[key].dark[name]]));
        updated.dark = { ...updated.dark, ...Object.fromEntries(names.map(name => [name, preset.dark[name]])) };
        updated.gamesSelectionRevision = 1;
        updates[key] = updated;
      }
      // Add newly supported tokens without replacing the user's saved values.
      if (preset.id === 'showcase-vc-legends' && !existing[key]?.legendsSoftHoverRevision) {
        const updated = updates[key] || { ...existing[key] };
        updated.legendsSoftHoverBackup = {};
        const name = '--theme-color-field-border-hover';
        for (const mode of ['light', 'dark']) {
          if (Object.hasOwn(existing[key]?.[mode] || {}, name)) updated.legendsSoftHoverBackup[mode] = existing[key][mode][name];
          updated[mode] = { ...updated[mode], [name]: preset[mode][name] };
        }
        updated.legendsSoftHoverRevision = 1;
        updates[key] = updated;
      }
      if (preset.id.startsWith('showcase-') && !['showcase-gta', 'showcase-games', 'showcase-dtf', 'showcase-classic', 'showcase-contrast', 'showcase-vc-classic', 'showcase-vc-contrast'].includes(preset.id) && !existing[key]?.fieldHoverPaletteRevision) {
        const updated = updates[key] || { ...existing[key] };
        const names = ['--theme-color-accent-subtle', '--theme-color-accent-subtlest', '--theme-color-accent-tint', '--theme-color-field-border-hover', '--theme-shadow-field'];
        updated.fieldHoverPaletteBackup = {};
        for (const mode of ['light', 'dark']) {
          updated.fieldHoverPaletteBackup[mode] = Object.fromEntries(names.filter(name => Object.hasOwn(existing[key]?.[mode] || {}, name)).map(name => [name, existing[key][mode][name]]));
          updated[mode] = { ...updated[mode], ...Object.fromEntries(names.filter(name => Object.hasOwn(preset[mode], name)).map(name => [name, preset[mode][name]])) };
        }
        updated.fieldHoverPaletteRevision = 1;
        updates[key] = updated;
      }
      if (['preset-games', 'showcase-games'].includes(preset.id) && !existing[key]?.gamesSoftButtonsRevision) {
        const updated = updates[key] || { ...existing[key] };
        const names = ['button-minimal', 'button-minimal-hover', 'button-minimal-pressed', 'button-secondary', 'round-button-background']
          .map(name => '--theme-color-' + name);
        updated.gamesSoftButtonsBackup = Object.fromEntries(names.filter(name => Object.hasOwn(existing[key]?.dark || {}, name))
          .map(name => [name, existing[key].dark[name]]));
        updated.dark = { ...updated.dark, ...Object.fromEntries(names.map(name => [name, preset.dark[name]])) };
        updated.gamesSoftButtonsRevision = 1;
        updates[key] = updated;
      }
      if (!existing[key]?.floatingShadowRevision && preset.dark?.['--theme-shadow-floating']) {
        const updated = updates[key] || { ...existing[key] };
        const name = '--theme-shadow-floating';
        if (existing[key]?.dark?.[name]) updated.floatingShadowBackup = existing[key].dark[name];
        updated.dark = { ...updated.dark, [name]: preset.dark[name] };
        updated.floatingShadowRevision = 1;
        updates[key] = updated;
      }
      if (!existing[key]?.negativeTextRevision) {
        const updated = updates[key] || { ...existing[key] };
        for (const mode of ['light', 'dark']) {
          const value = preset[mode]['--theme-color-on-negative'];
          if (value) updated[mode] = { ...updated[mode], '--theme-color-on-negative': value };
        }
        updated.negativeTextRevision = 1;
        updates[key] = updated;
      }
      const popover = preset.dark?.['--theme-color-popover-background'];
      const popoverRGB = /^#[a-f\d]{6}$/i.test(popover || '') ? [1, 3, 5].map(i => parseInt(popover.slice(i, i + 2), 16)) : null;
      if (preset.id.startsWith('showcase-') && popoverRGB && Math.max(...popoverRGB) - Math.min(...popoverRGB) > 3 && (existing[key]?.darkSurfacesRevision || 0) < 2) {
        const updated = updates[key] || { ...existing[key] };
        const names = ['popover-background', 'popover-item-background-selected',
          'popover-item-background-selected-hover', 'search-field-background', 'check-background']
          .map(name => '--theme-color-' + name);
        const previous = Object.fromEntries(names.filter(name => Object.hasOwn(existing[key]?.dark || {}, name))
          .map(name => [name, existing[key].dark[name]]));
        updated.darkSurfacesBackup = existing[key]?.darkSurfacesBackup || previous;
        updated.darkSurfacesBackups = { ...existing[key]?.darkSurfacesBackups, [existing[key]?.darkSurfacesRevision || 0]: previous };
        updated.dark = { ...updated.dark, ...Object.fromEntries(names.filter(name => preset.dark[name])
          .map(name => [name, preset.dark[name]])) };
        updated.darkSurfacesRevision = 2;
        updates[key] = updated;
      }
      if (preset.id.startsWith('showcase-') && !existing[key]?.skeletonPaletteRevision) {
        const updated = updates[key] || { ...existing[key] };
        const name = '--theme-color-border';
        const backups = {};
        for (const mode of ['light', 'dark']) {
          const next = preset[mode][name];
          const rgb = /^#[a-f\d]{6}$/i.test(next || '') ? [1, 3, 5].map(i => parseInt(next.slice(i, i + 2), 16)) : null;
          if (rgb && Math.max(...rgb) - Math.min(...rgb) > 3) {
            if (Object.hasOwn(existing[key]?.[mode] || {}, name)) backups[mode] = existing[key][mode][name];
            updated[mode] = { ...updated[mode], [name]: next };
          }
        }
        updated.skeletonPaletteBackup = backups;
        updated.skeletonPaletteRevision = 1;
        updates[key] = updated;
      }
      if (preset.id.startsWith('showcase-') && !existing[key]?.neutralPaletteRevision) {
        const updated = updates[key] || { ...existing[key] };
        const names = ['field-background', 'field-background-hover', 'field-background-disabled',
          'field-border', 'field-border-opaque', 'check-background', 'check-border-disabled',
          'field-icon-disabled', 'background-secondary'].map(name => '--theme-color-' + name);
        for (const mode of ['light', 'dark']) {
          for (const name of names) {
            const previous = existing[key]?.[mode]?.[name];
            const next = preset[mode][name];
            const rgb = value => /^#[a-f\d]{6}$/i.test(value || '')
              ? [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16)) : null;
            const a = rgb(previous), b = rgb(next);
            // Only replace inherited near-gray values with the new tinted shade.
            if (a && b && Math.max(...a) - Math.min(...a) <= 3 && Math.max(...b) - Math.min(...b) > 3) {
              updated[mode] = { ...updated[mode], [name]: next };
            }
          }
        }
        updated.neutralPaletteRevision = 1;
        updates[key] = updated;
      }
      if (preset.id.startsWith('showcase-') && ['light', 'dark'].every(mode => /^(?:radial|linear)-gradient\(/.test(preset[mode]['--theme-color-background'])) && !existing[key]?.pageGradientRevision) {
        const updated = updates[key] || { ...existing[key] };
        for (const mode of ['light', 'dark']) {
          const value = preset[mode]['--theme-color-background'];
          const solid = value.match(/#[a-f\d]{6}\s*$/i)?.[0]?.trim();
          const previous = existing[key]?.[mode]?.['--theme-color-background'];
          if (!previous || previous.toUpperCase() === solid?.toUpperCase()) {
            updated[mode] = { ...updated[mode], '--theme-color-background': value };
          }
        }
        updated.pageGradientRevision = 1;
        updates[key] = updated;
      }
      if (existing[key] && preset.id.startsWith('showcase-')) {
        for (const mode of ['light', 'dark']) {
          for (const name of ['--theme-display-pattern', '--theme-color-header-icon']) {
            if (!Object.hasOwn(existing[key][mode] || {}, name)) {
              const value = preset[mode][name];
              if (value) {
                const updated = updates[key] || { ...existing[key] };
                updated[mode] = { ...updated[mode], [name]: value };
                updates[key] = updated;
              }
            }
          }
        }
      }
      // Replace only the inherited Classic hover, once. Keep custom stage edits.
      if (preset.id.startsWith('showcase-') && !existing[key]?.menuHoverRevision) {
        const updated = updates[key] || { ...existing[key] };
        const name = '--theme-color-popover-item-background-selected-hover';
        for (const mode of ['light', 'dark']) {
          const previous = existing[key]?.[mode]?.[name];
          const classic = mode === 'light' ? '#E5F0FF' : '#39393A';
          if (previous && previous.toUpperCase() === classic && preset[mode][name]) {
            updated[mode] = { ...updated[mode], [name]: preset[mode][name] };
          }
        }
        updated.menuHoverRevision = 1;
        updates[key] = updated;
      }
      if (preset.id === 'showcase-movies' && (existing[key]?.moviesAccentRevision || 0) < 2) {
        const updated = updates[key] || { ...existing[key] };
        if (!existing[key]?.moviesAccentBackup) updated.moviesAccentBackup = { ...existing[key]?.dark };
        for (const mode of ['light', 'dark']) {
          if (mode === 'light' && existing[key]?.moviesAccentRevision >= 1) continue;
          const colors = Object.fromEntries(Object.entries(preset[mode]).filter(([name]) =>
            /^--theme-color-(?:accent(?:-|$)|button-(?:secondary|minimal|transparent|subtle)(?:-|$)|on-fill$|field-(?:border-(?:focus|hover)|icon)$|round-button-background$|brand-(?:primary|primary-bright|background|distribution-background|icon|content-background)$)/.test(name)));
          updated[mode] = { ...updated[mode], ...colors };
        }
        updated.moviesAccentRevision = 2;
        updates[key] = updated;
      }
      if (preset.id === 'showcase-movies' && !existing[key]?.moviesMinimalRevision) {
        const updated = updates[key] || { ...existing[key] };
        const names = ['button-minimal', 'button-minimal-hover', 'button-minimal-pressed', 'round-button-background']
          .map(name => '--theme-color-' + name);
        updated.moviesMinimalBackup = Object.fromEntries(names.filter(name => Object.hasOwn(existing[key]?.dark || {}, name))
          .map(name => [name, existing[key].dark[name]]));
        updated.dark = { ...updated.dark, ...Object.fromEntries(names.map(name => [name, preset.dark[name]])) };
        updated.moviesMinimalRevision = 1;
        updates[key] = updated;
      }
      if (!['showcase-classic', 'showcase-contrast', 'showcase-vc-classic', 'showcase-vc-contrast'].includes(preset.id) && !existing[key]?.brandPaletteRevision) {
        const updated = updates[key] || { ...existing[key] };
        for (const mode of ['light', 'dark']) {
          const shades = Object.fromEntries(Object.entries(preset[mode]).filter(([name]) =>
            /^--theme-color-brand-(?:primary|primary-bright|background|distribution-background|icon|content-background)$/.test(name)));
          updated[mode] = { ...updated[mode], ...shades };
        }
        updated.brandPaletteRevision = 1;
        updates[key] = updated;
      }
      if (!library.profiles.some(item => item.id === preset.id)) {
        library.profiles.push({ id: preset.id, name: preset.name, base: preset.base });
        changed = true;
      }
    }
    if (changed) updates[libraryKey] = library;
    if (Object.keys(updates).length) await storage.set(updates);
    return { installed: OsnovaPresetPalettes.map(item => item.name) };
  }
};
