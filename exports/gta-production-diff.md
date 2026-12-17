# GTA: сравнение расширения с токенами прода

Источник: два набора токенов, предоставленных пользователем. Эталон сохранён в `showcase/gta-production.json`. Формулы к нему не применяются. Рисунок скопирован с исходного URL и хранится локально без изменения PNG.

| Схема | Токен | Было | На проде |
|---|---|---|---|
| light | --theme-color-accent-strong | #950A6F | #880567 |
| light | --theme-color-accent-strongest | #8B0968 | #780256 |
| light | --theme-color-accent-subtle | #E5BBD9 | #ECC5FF |
| light | --theme-color-accent-subtlest | #F4E2EF | #F8DEFC |
| light | --theme-color-accent-tint | rgba(162, 11, 121, 0.12) | rgba(162, 11, 121, .12) |
| light | --theme-color-background-highlight | #F2F9FF | #F9EDFF |
| light | --theme-color-background-secondary | #F8F4F7 | #F9EDFF |
| light | --theme-color-background-selected | #E5F0FF | #F8DEFC |
| light | --theme-color-background-selected-hover | #D1E3FF | #ECC5FF |
| light | --theme-color-border | #EEE2EA | #ECD2F1 |
| light | --theme-color-border-over-background | #DBDBDB | #DDBAE7 |
| light | --theme-color-brand-background | #F8EBF4 | #F8E6FF |
| light | --theme-color-brand-content-background | #F0D8EA | #FF8ACB |
| light | --theme-color-brand-distribution-background | #F4E2EF | #F9EDFF |
| light | --theme-color-brand-icon | #A86E99 | #ECC5FF |
| light | --theme-color-brand-primary-bright | #AB2386 | #A20B79 |
| light | --theme-color-button-minimal | #F8EBF4 | #FAEDFF |
| light | --theme-color-button-minimal-hover | #F4E2EF | #F6DCFF |
| light | --theme-color-button-minimal-pressed | #F0D8EA | #F2CEFF |
| light | --theme-color-button-secondary | #F9F0F7 | #FFFFFF |
| light | --theme-color-button-subtle | #FAF3F8 | #FFFFFF |
| light | --theme-color-button-subtle-hover | #F4E2EF | #FAFAFA |
| light | --theme-color-button-subtle-pressed | #F0D8EA | #EDEDED |
| light | --theme-color-button-transparent-hover | rgba(162, 11, 121, 0.07) | rgba(0,0,0,.04) |
| light | --theme-color-button-transparent-pressed | rgba(162, 11, 121, 0.11) | rgba(0,0,0,.06) |
| light | --theme-color-check-background | #F6F0F4 | #FDF4FF |
| light | --theme-color-check-border-disabled | #E7D7E2 | #DBDBDB |
| light | --theme-color-feed-gap | отсутствовал | transparent |
| light | --theme-color-field-background | #F8F4F7 | #FFFAFD |
| light | --theme-color-field-background-disabled | #F8F4F7 | #F5F5F5 |
| light | --theme-color-field-border | rgba(0, 0, 0, .03) | #F0DBEA |
| light | --theme-color-field-border-hover | #E5BBD9 | #ECC5FF |
| light | --theme-color-field-border-opaque | #F3EBF0 | #EDEDED |
| light | --theme-color-field-icon-disabled | #CFAFC5 | #B8B8B8 |
| light | --theme-color-filter-field-background-selected | #F2F9FF | #FFF5FD |
| light | --theme-color-popover-item-background-selected | #F8E6FF | #FBF0FF |
| light | --theme-color-popover-item-background-selected-hover | #EEDDF5 | #F8DEFC |
| light | --theme-color-ripple | отсутствовал | #A20B79 |
| light | --theme-color-round-button-background | #F8EBF4 | #FFE5F8 |
| light | --theme-color-text-secondary | #594463 | #60476B |
| light | --theme-color-text-tertiary | #6A5773 | #927D9B |
| light | --theme-gradient-brand-header | radial-gradient(ellipse 42% 170% at 12% 105%, #FFADAE, transparent), radial-gradient(ellipse 58% 145% at 45% -38%, #FFD0E6, transparent), radial-gradient(ellipse 54% 210% at 93% 10%, #DCA0ED, transparent) | radial-gradient(ellipse 42% 170% at 12% 105%, #FFC0A6, transparent), radial-gradient(ellipse 58% 145% at 45% -38%, #FFD0E6, transparent), radial-gradient(ellipse 54% 210% at 93% 10%, #C8A6F2, transparent) |
| light | --theme-gradient-marketplace-banner-blue | radial-gradient(var(--rgxy), #FFFFFF 0%, #E3F2FF 100%) | (пустое значение) |
| light | --theme-gradient-marketplace-banner-orange | radial-gradient(var(--rgxy), #FFFFFF 0%, #FFEEDC 100%) | (пустое значение) |
| light | --theme-gradient-pattern | linear-gradient(90deg, #B1411A, #A732BC, #6844D6) | linear-gradient(90deg, #D64F20, #9E1DB4, #6945D8) |
| light | --theme-image-pattern | @pattern:showcase-gta | url(https://leonardo.osnova.io/2a0f019f-675d-508e-96f7-0a6c492a6dd8/) |
| light | --theme-opacity-pattern | 0.12 | .1 |
| light | --theme-shadow-button-secondary | отсутствовал | 0 0 2px rgba(0, 0, 0, .04), 0 1px 2px rgba(0, 0, 0, .1), inset 0 -1px 0 rgba(0, 0, 0, .06) |
| light | --theme-shadow-button-secondary-hover | отсутствовал | 0 2px 4px rgba(0, 0, 0, .09), inset 0 -1px 0 rgba(0, 0, 0, .06) |
| light | --theme-shadow-button-secondary-pressed | отсутствовал | 0 0 2px rgba(0, 0, 0, .05), inset 0 -1px 0 rgba(0, 0, 0, .06) |
| light | --theme-shadow-field | отсутствовал | 0 0 0 3px #F8DEFC |
| light | --theme-shadow-floating | отсутствовал | 0 4px 20px rgba(0, 0, 0, .08), 0 0 1px rgba(0, 0, 0, .16) |
| light | --theme-shadow-search-field | отсутствовал | none |
| light | --theme-shadow-slider-inset | отсутствовал | inset 0px .5px 1.5px rgba(0, 0, 0, .25) |
| light | --theme-shadow-slider-thumb | отсутствовал | 0px 3px 8px rgba(22, 18, 18, .15), 0px .5px 1px rgba(28, 26, 26, .04), 0px 1px .5px rgba(28, 26, 26, .03), 0px 2px .5px rgba(27, 27, 28, .03), 0px 2.5px .5px rgba(0, 0, 0, .02), 0px 2px 1px rgba(0, 0, 0, .02) |
| light | --theme-shadow-updates | отсутствовал | .5px 0 0 rgba(0, 0, 0, .1), -.5px 0 0 rgba(0, 0, 0, .1), 0 -.5px 0 rgba(0, 0, 0, .05), 0 4px 7px rgba(0, 0, 0, .08), 0 1px 1px rgba(0, 0, 0, .1) |
| dark | --theme-color-accent | #5CF4EA | #08C5DD |
| dark | --theme-color-accent-strong | #6CF5EC | #1AE4FF |
| dark | --theme-color-accent-strongest | #78F6EE | #B4FFF9 |
| dark | --theme-color-accent-subtle | #385C6D | #365262 |
| dark | --theme-color-accent-subtlest | #303A51 | #2C1C40 |
| dark | --theme-color-accent-tint | rgba(92, 244, 234, 0.12) | rgba(8, 197, 221, .12) |
| dark | --theme-color-background-content | #2A203C | #231535 |
| dark | --theme-color-background-highlight | rgba(255, 255, 255, .03) | #302047 |
| dark | --theme-color-background-secondary | #282B40 | #302047 |
| dark | --theme-color-background-selected | #39393A | #2C1C40 |
| dark | --theme-color-background-selected-hover | #424243 | #365262 |
| dark | --theme-color-background-warning | rgba(255, 255, 255, 0.06) | rgba(255, 255, 255, .06) |
| dark | --theme-color-border | #3B324C | #413056 |
| dark | --theme-color-border-over-background | #363636 | #523C6B |
| dark | --theme-color-brand-background | #2E314A | #180D2B |
| dark | --theme-color-brand-content-background | #324258 | #3F1B60 |
| dark | --theme-color-brand-distribution-background | #303951 | #302047 |
| dark | --theme-color-brand-icon | #519099 | #365262 |
| dark | --theme-color-brand-primary | #5CF4EA | #08C5DD |
| dark | --theme-color-brand-primary-bright | #6CF5EC | #08C5DD |
| dark | --theme-color-button-minimal | #2E314A | #382550 |
| dark | --theme-color-button-minimal-hover | #303A51 | #4A3267 |
| dark | --theme-color-button-minimal-pressed | #324258 | #593F77 |
| dark | --theme-color-button-secondary | #2D2D46 | #5F539D |
| dark | --theme-color-button-subtle | #2D2B45 | #231535 |
| dark | --theme-color-button-subtle-hover | #303A51 | #2F1D45 |
| dark | --theme-color-button-subtle-pressed | #324258 | #392453 |
| dark | --theme-color-button-transparent-hover | rgba(92, 244, 234, 0.07) | rgba(0,0,0,.04) |
| dark | --theme-color-button-transparent-pressed | rgba(92, 244, 234, 0.11) | rgba(0,0,0,.06) |
| dark | --theme-color-check-background | #756E80 | #3C1F65 |
| dark | --theme-color-check-border-disabled | #2A2C43 | #2E2E2E |
| dark | --theme-color-feed-gap | отсутствовал | transparent |
| dark | --theme-color-field-background | #39304A | #180F24 |
| dark | --theme-color-field-background-disabled | #302742 | #333333 |
| dark | --theme-color-field-background-hover | #413951 | #36234D |
| dark | --theme-color-field-border-focus | #5CF4EA | #08C5DD |
| dark | --theme-color-field-border-hover | #385C6D | #365262 |
| dark | --theme-color-field-border-opaque | #232538 | #262626 |
| dark | --theme-color-field-icon-disabled | #B4B7D0 | #B8B8B8 |
| dark | --theme-color-filter-field-background-selected | #2A3137 | #344350 |
| dark | --theme-color-on-fill | #000000 | #1C142B |
| dark | --theme-color-popover-background | #271D37 | #231535 |
| dark | --theme-color-popover-item-background-selected | #2B2E45 | #2C1B43 |
| dark | --theme-color-popover-item-background-selected-hover | #3C3F54 | #2C1C40 |
| dark | --theme-color-ripple | отсутствовал | currentColor |
| dark | --theme-color-round-button-background | #2E314A | rgba(255, 255, 255, .15) |
| dark | --theme-color-search-field-background | #271D37 | #231535 |
| dark | --theme-color-search-field-border | #363636 | #33214A |
| dark | --theme-color-text-secondary | #D2C5D8 | #A784AE |
| dark | --theme-color-text-tertiary | #BDB0C4 | #936E9B |
| dark | --theme-gradient-brand-header | radial-gradient(ellipse 42% 170% at 12% 105%, #551E55, transparent), radial-gradient(ellipse 58% 145% at 45% -38%, #652D78, transparent), radial-gradient(ellipse 54% 210% at 93% 10%, #36306E, transparent) | radial-gradient(ellipse 42% 170% at 12% 105%, #661F50, transparent), radial-gradient(ellipse 58% 145% at 45% -38%, #652D78, transparent), radial-gradient(ellipse 54% 210% at 93% 10%, #2E3779, transparent) |
| dark | --theme-gradient-marketplace-banner-blue | radial-gradient(var(--rgxy), #598CB5 0%, #052B4A 100%) | (пустое значение) |
| dark | --theme-gradient-marketplace-banner-orange | radial-gradient(var(--rgxy), #BF905A 0%, #4A3823 100%) | (пустое значение) |
| dark | --theme-gradient-pattern | linear-gradient(90deg, #9A77FF, #EA5DBC, #45A7AA) | linear-gradient(90deg, #9976FF, #FF65CB, #5CF4EA) |
| dark | --theme-image-pattern | @pattern:showcase-gta | url(https://leonardo.osnova.io/2a0f019f-675d-508e-96f7-0a6c492a6dd8/) |
| dark | --theme-opacity-pattern | 0.15 | .15 |
| dark | --theme-opacity-ripple | .22 | .1 |
| dark | --theme-shadow-button-secondary | отсутствовал | inset 0 0 0 1px rgba(255, 255, 255, .02), 0 1px 3px rgba(0, 0, 0, .14) |
| dark | --theme-shadow-button-secondary-hover | отсутствовал | inset 0 0 0 1px rgba(255, 255, 255, .05), 0 1px 4px rgba(0, 0, 0, .22) |
| dark | --theme-shadow-button-secondary-pressed | отсутствовал | inset 0 0 0 1px rgba(255, 255, 255, .1), 0 1px 4px rgba(0, 0, 0, .29) |
| dark | --theme-shadow-field | отсутствовал | 0 0 0 3px #2C1C40 |
| dark | --theme-shadow-floating | 0 4px 20px rgba(0, 0, 0, .32), 0 0 0 1px rgba(255, 255, 255, .08) | 0 4px 20px rgba(255, 255, 255, .072), 0 0 0 1px #33214A |
| dark | --theme-shadow-search-field | отсутствовал | none |
| dark | --theme-shadow-slider-inset | отсутствовал | inset 0px .5px 1.5px rgba(0, 0, 0, .25) |
| dark | --theme-shadow-slider-thumb | отсутствовал | 0 2px 6px rgba(0, 0, 0, .32), 0 0 0 1px #33214A |
| dark | --theme-shadow-updates | отсутствовал | .5px 0 0 #33214A, -.5px 0 0 #33214A, 0 -.5px 0 #33214A, 0 4px 7px rgba(0, 0, 0, .12), 0 1px 1px #33214A |
