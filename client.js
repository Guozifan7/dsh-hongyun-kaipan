/**
 * 红运开盘 · 金牛涨停 — browser half.
 *
 * A classic DSH client module. Everything is local and disposable:
 *   - theme tokens are one `ctx.theme.overrideTokens` layer;
 *   - `shell.overlay` hosts the market-open entrance;
 *   - `settings.general.item` hosts a replay control;
 *   - the sidebar and blank-session marks become the original 金牛 emblem.
 */
window.__ModuleLoader__.load({
  id: 'dsh-hongyun-kaipan',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const PACKAGE = 'dsh-hongyun-kaipan'
    const NS = 'skin.hongyun-kaipan'
    const INTRO_FADE_AT = 3400
    const INTRO_TOTAL = 4000
    const INTRO_SKIP_MS = 180
    const INTRO_REDUCED_MS = 1500

    /* ------------------------------------------------------------------ */
    /* Locale dictionaries (zh is the source language, en is the fallback) */
    /* ------------------------------------------------------------------ */

    const ZH = {
      brand: '红运开盘',
      title: '涨停！',
      tagline: '金牛开道，一路长红',
      skip: '跳过',
      introLabel: '红运开盘 · 涨停！金牛开道，一路长红',
      settingsTitle: '红运开盘 · 金牛涨停',
      settingsStatus: '已启用 · 跟随明暗外观',
      settingsDescription: '金牛迎日，祝你开市大吉。',
      settingsHint: '重播开场动画；在「插件」停用本皮肤即可恢复默认外观。',
      replay: '重播开场',
      replayAria: '重播「红运开盘」入场动画',
    }

    const EN = {
      brand: 'HONGYUN KAIPAN',
      title: 'LIMIT UP!',
      tagline: 'Good fortune at every open',
      skip: 'Skip',
      introLabel: 'Hongyun Kaipan · Limit Up! Good fortune at every open',
      settingsTitle: 'Hongyun Kaipan · Golden Bull',
      settingsStatus: 'Active · Follows light and dark appearance',
      settingsDescription: 'A golden bull to welcome the opening bell.',
      settingsHint: 'Replay the opening here. Disable this skin under Plugins to restore the default look.',
      replay: 'Replay opening',
      replayAria: 'Replay the Hongyun Kaipan entrance animation',
    }

    /* ------------------------------------------------------------------ */
    /* Semantic theme tokens                                               */

    const LIGHT_TOKENS = {
      '--dsw-alias-bg-base': '#FFFBFA',
      '--dsw-alias-bg-layer-1': '#FFFFFF',
      '--dsw-alias-bg-layer-2': '#FFF4F2',
      '--dsw-alias-bg-layer-3': '#FFE9E6',
      '--dsw-alias-bg-overlay': '#FFEAE6',
      '--dsw-alias-bg-module-platform': '#FFF1EF',
      '--dsw-alias-bg-multi-select': '#FFE3DE',
      '--dsw-alias-bg-skeleton': 'rgba(117, 56, 26, 0.08)',
      '--dsw-alias-bg-mask-1': 'rgba(46, 12, 9, 0.42)',
      '--dsw-alias-bg-mask-2': 'rgba(46, 12, 9, 0.16)',
      '--dsw-alias-bg-mask-3': 'rgba(46, 12, 9, 0.50)',
      '--dsw-alias-bg-mask-drop': 'rgba(255, 248, 232, 0.78)',
      '--dsw-alias-bg-document-preview': '#F6F3F3',
      '--dsw-alias-label-document-preview': '#5F4538',
      '--dsw-alias-bg-document-selection': 'rgba(196, 61, 35, 0.25)',
      '--dsw-alias-bg-presentation-stage': '#1C0808',

      '--dsw-alias-label-primary': '#241B20',
      '--dsw-alias-label-secondary': '#57484E',
      '--dsw-alias-label-tertiary': '#78656B',
      '--dsw-alias-label-caption': '#806D72',
      '--dsw-alias-label-primary-bluish': '#55271E',
      '--dsw-alias-label-primary-dimmed': '#3D2119',
      '--dsw-alias-label-primary-foreground': '#FFFFFF',
      '--dsw-alias-label-primary-inverted': '#FFF7E8',
      '--dsw-alias-label-dimmed': '#DEC3A4',
      '--dsw-alias-label-on-color': '#FFFFFF',
      '--dsw-alias-label-shimmer': 'rgba(91, 38, 19, 0.28)',
      '--dsw-alias-label-deep-diving': '#8F2518',
      '--dsw-alias-label-deep-diving-shimmer': '#D09033',
      '--dsw-alias-link': '#BF112B',
      '--dsw-alias-menu-icon': '#4A2A20',

      '--dsw-alias-brand-primary': '#D71932',
      '--dsw-alias-brand-primary-invert': '#FFF3DB',
      '--dsw-alias-brand-text': '#B60C24',
      '--dsw-alias-brand-primary-new-colorprimary-new-color': '#D71932',
      '--dsw-alias-button-primary-fill': '#D71932',
      '--dsw-alias-button-primary-hover': '#B80721',
      '--dsw-alias-button-primary-dimmed': '#FFD9D9',
      '--dsw-alias-button-info-fill': '#D71932',
      '--dsw-alias-button-info-hover': '#B80721',
      '--dsw-alias-button-contrast-fill': '#4A2518',
      '--dsw-alias-button-elevated-fill': '#FFFFFF',
      '--dsw-alias-button-floating-fill': '#FFFFFF',
      '--dsw-alias-button-floating-hover': '#FFEFEE',
      '--dsw-alias-button-ghost-active-border': '#C1845D',
      '--dsw-alias-button-ghost-active-fill': '#FFE3E3',
      '--dsw-alias-button-ghost-active-hover': '#FFD3D3',
      '--dsw-alias-button-tool-bar-fill-invisible': 'rgba(75, 31, 16, 0.35)',
      '--dsw-alias-button-tool-bar-fill': 'rgba(104, 65, 39, 0.50)',
      '--dsw-alias-button-tool-bar-hover': 'rgba(104, 65, 39, 0.64)',

      '--dsw-alias-border-l1': 'rgba(86, 37, 55, 0.07)',
      '--dsw-alias-border-l2': 'rgba(86, 37, 55, 0.13)',
      '--dsw-alias-border-l2-darkmode-thin': 'rgba(86, 37, 55, 0.13)',
      '--dsw-alias-border-l3': 'rgba(86, 37, 55, 0.20)',
      '--dsw-alias-border-l4': 'rgba(86, 37, 55, 0.27)',
      '--dsw-alias-border-selected': '#D71932',
      '--dsw-alias-appearance-selected-fill': '#FFDCDD',
      '--dsw-alias-appearance-selected-border': '#D71932',

      '--dsw-alias-interactive-bg-hover': 'rgba(216, 23, 53, 0.06)',
      '--dsw-alias-interactive-bg-active': 'rgba(216, 23, 53, 0.11)',
      '--dsw-alias-interactive-bg-hover-accent': 'rgba(216, 23, 53, 0.12)',
      '--dsw-alias-interactive-bg-hover-danger': 'rgba(200, 30, 30, 0.08)',
      '--dsw-alias-interactive-bg-hover-solid': '#FFEEED',

      '--dsw-alias-state-business-primary': '#D71932',
      '--dsw-alias-state-business-tertiary': '#F9E0D1',
      '--dsw-alias-state-error-primary': '#BA1F1F',
      '--dsw-alias-state-error-secondary': '#E76A55',
      '--dsw-alias-state-idle-primary': '#CBB39B',
      '--dsw-alias-state-success-primary': '#1D8B63',
      '--dsw-alias-state-success-secondary': '#4CAF87',
      '--dsw-alias-state-success-tertiary': '#DEF3E8',
      '--dsw-alias-state-warn-primary': '#D69A2E',
      '--dsw-alias-state-warn-secondary': '#EDC064',
      '--dsw-alias-state-warn-tertiary': '#FCEFD5',
      '--dsw-alias-state-warn-label': '#996613',
      '--dsw-alias-state-done-primary': '#A66A1C',
      '--dsw-alias-chart-messages': '#C7442B',
      '--dsw-alias-chart-tools': '#BC8C30',
      '--dsw-alias-chart-system': '#A98D79',
      '--dsw-alias-trajectory-accent': '#D71932',

      '--dsw-alias-card-fill': '#FFFFFF',
      '--dsw-alias-card-fill-hover': '#FFF1F0',
      '--dsw-alias-card-tile-fill': 'rgba(220, 32, 51, 0.06)',
      '--dsw-alias-hovercard-bg': '#281C24',
      '--dsw-alias-hovercard-label-primary': '#FFF3E0',
      '--dsw-alias-hovercard-label-secondary': '#E8CAB3',
      '--dsw-alias-hovercard-label-tertiary': '#C4A58F',
      '--dsw-alias-hovercard-state-done': '#F7D58B',
      '--dsw-alias-hovercard-state-error': '#FF8A7A',
      '--dsw-alias-toast-bg': '#281C24',
      '--dsw-alias-toast-label': '#FFF2DC',
      '--dsw-alias-toast-action': '#FFD98A',
      '--dsw-alias-tooltip-bg': '#281C24',
      '--dsw-alias-tooltip-label': '#FFF6E6',
      '--dsw-alias-tooltip-key-bg': 'rgba(255, 236, 197, 0.16)',
      '--dsw-alias-switch-thumb': '#FFFFFF',

      '--dsw-alias-markdown-code-block': '#F6F4F5',
      '--dsw-alias-markdown-code-block-banner': '#EFEAEB',
      '--dsw-alias-markdown-code-segment-selected': '#FFFFFF',
      '--dsw-alias-markdown-code-segment-unselected': '#EFEBEC',
      '--dsw-alias-markdown-inline-code': '#F6EDEF',
      '--dsw-alias-markdown-placeholder': '#FBF1E1',
      '--dsw-alias-markdown-tag': '#FFE7E3',
      '--dsw-alias-markdown-citation': '#F2DDC3',
      '--dsw-alias-scrollbar-bg-l1': '#E4D4D6',
      '--dsw-alias-scrollbar-bg-l2': '#D9C5C9',
      '--dsw-alias-scrollbar-hover-l1': '#C6ACB2',
      '--dsw-alias-scrollbar-hover-l2': '#B49398',
      '--dsw-alias-illustration-background': '#F6E8D2',
      '--dsw-alias-illustration-backing': '#E6C7A2',
      '--dsw-alias-illustration-detail': '#D9B28B',
      '--dsw-alias-illustration-inset': '#FBF0DF',
      '--dsw-alias-illustration-shadow': '#E6C7A2',
      '--dsw-alias-illustration-surface': '#FBF0DF',

      '--dsw-specific-sidebar-fill': '#FFF0ED',
      '--dsw-specific-sidebar-nav-item-active': '#FFCFCB',
      '--dsw-specific-sidebar-nav-item-active-accent': '#FFC6BE',
      '--dsw-specific-sidebar-nav-item-hover': '#FFDFDB',
      '--dsw-specific-selector': '#FFE8E6',
      '--dsw-specific-input-major': '#FFFFFF',
      '--dsw-specific-menu': 'rgba(255, 252, 252, 0.86)',
      '--dsw-alias-menu-group-header-fill': 'rgba(255, 242, 241, 0.96)',
      '--dsw-specific-tip': '#F9E8CE',
      '--dsw-specific-login-input': '#FFFFFF',
      '--dsw-specific-bubble': '#FFE4E1',
      '--dsw-specific-bubble-highlight': '#FFCCC5',
      '--dsw-specific-guide-hero': '#F0D9BA',
      '--dsw-specific-file-upload-track': 'rgba(0, 0, 0, 0.08)',
      '--dsw-specific-sidebar-right-flash': '#E7A93F',
    }

    const DARK_TOKENS = {
      '--dsw-alias-bg-base': '#141419',
      '--dsw-alias-bg-layer-1': '#1B1B22',
      '--dsw-alias-bg-layer-2': '#24242D',
      '--dsw-alias-bg-layer-3': '#30303B',
      '--dsw-alias-bg-overlay': '#33313A',
      '--dsw-alias-bg-module-platform': '#19191F',
      '--dsw-alias-bg-multi-select': '#3B232D',
      '--dsw-alias-bg-skeleton': 'rgba(255, 220, 178, 0.09)',
      '--dsw-alias-bg-mask-1': 'rgba(7, 2, 3, 0.64)',
      '--dsw-alias-bg-mask-2': 'rgba(7, 2, 3, 0.30)',
      '--dsw-alias-bg-mask-3': 'rgba(7, 2, 3, 0.55)',
      '--dsw-alias-bg-mask-drop': 'rgba(29, 13, 14, 0.78)',
      '--dsw-alias-bg-document-preview': '#18181E',
      '--dsw-alias-label-document-preview': '#D3B8A5',
      '--dsw-alias-bg-document-selection': 'rgba(235, 170, 96, 0.32)',
      '--dsw-alias-bg-presentation-stage': '#0D0607',

      '--dsw-alias-label-primary': '#FFF9F7',
      '--dsw-alias-label-secondary': '#D9CED1',
      '--dsw-alias-label-tertiary': '#ADA1AA',
      '--dsw-alias-label-caption': '#A5959E',
      '--dsw-alias-label-primary-bluish': '#F9E7D0',
      '--dsw-alias-label-primary-dimmed': '#E7D5BF',
      '--dsw-alias-label-primary-foreground': '#22100B',
      '--dsw-alias-label-primary-inverted': '#3A1F1B',
      '--dsw-alias-label-dimmed': '#593A33',
      '--dsw-alias-label-on-color': '#FFFFFF',
      '--dsw-alias-label-shimmer': 'rgba(255, 232, 188, 0.38)',
      '--dsw-alias-label-deep-diving': '#E9B860',
      '--dsw-alias-label-deep-diving-shimmer': '#FFE7A8',
      '--dsw-alias-link': '#FFC271',
      '--dsw-alias-menu-icon': '#EAD6BF',

      '--dsw-alias-brand-primary': '#FF7475',
      '--dsw-alias-brand-primary-invert': '#2A1410',
      '--dsw-alias-brand-text': '#FF9893',
      '--dsw-alias-brand-primary-new-colorprimary-new-color': '#FF7475',
      '--dsw-alias-button-primary-fill': '#D52038',
      '--dsw-alias-button-primary-hover': '#C2142D',
      '--dsw-alias-button-primary-dimmed': '#582633',
      '--dsw-alias-button-info-fill': '#D52038',
      '--dsw-alias-button-info-hover': '#C2142D',
      '--dsw-alias-button-contrast-fill': '#F2CF86',
      '--dsw-alias-button-elevated-fill': '#302D36',
      '--dsw-alias-button-floating-fill': '#26242E',
      '--dsw-alias-button-floating-hover': '#393440',
      '--dsw-alias-button-ghost-active-border': '#9E7048',
      '--dsw-alias-button-ghost-active-fill': '#432432',
      '--dsw-alias-button-ghost-active-hover': '#532638',
      '--dsw-alias-button-tool-bar-fill-invisible': 'rgba(31, 15, 15, 0.40)',
      '--dsw-alias-button-tool-bar-fill': 'rgba(92, 55, 46, 0.52)',
      '--dsw-alias-button-tool-bar-hover': 'rgba(114, 68, 53, 0.64)',

      '--dsw-alias-border-l1': 'rgba(255, 232, 235, 0.07)',
      '--dsw-alias-border-l2': 'rgba(255, 232, 235, 0.13)',
      '--dsw-alias-border-l2-darkmode-thin': 'rgba(255, 232, 235, 0.07)',
      '--dsw-alias-border-l3': 'rgba(255, 232, 235, 0.19)',
      '--dsw-alias-border-l4': 'rgba(255, 232, 235, 0.25)',
      '--dsw-alias-border-selected': '#FF7475',
      '--dsw-alias-appearance-selected-fill': '#512431',
      '--dsw-alias-appearance-selected-border': '#FF7475',

      '--dsw-alias-interactive-bg-hover': 'rgba(255, 170, 176, 0.07)',
      '--dsw-alias-interactive-bg-active': 'rgba(255, 170, 176, 0.13)',
      '--dsw-alias-interactive-bg-hover-accent': 'rgba(255, 113, 125, 0.20)',
      '--dsw-alias-interactive-bg-hover-danger': 'rgba(255, 104, 92, 0.15)',
      '--dsw-alias-interactive-bg-hover-solid': '#362932',

      '--dsw-alias-state-business-primary': '#E9B85F',
      '--dsw-alias-state-business-tertiary': '#4C2331',
      '--dsw-alias-state-error-primary': '#FF7D6C',
      '--dsw-alias-state-error-secondary': '#FF9C86',
      '--dsw-alias-state-idle-primary': '#6D5046',
      '--dsw-alias-state-success-primary': '#54C99A',
      '--dsw-alias-state-success-secondary': '#82DBB3',
      '--dsw-alias-state-success-tertiary': '#1D3B32',
      '--dsw-alias-state-warn-primary': '#F0B64B',
      '--dsw-alias-state-warn-secondary': '#F6CF7C',
      '--dsw-alias-state-warn-tertiary': '#45331F',
      '--dsw-alias-state-warn-label': '#F3C574',
      '--dsw-alias-state-done-primary': '#F0C472',
      '--dsw-alias-chart-messages': '#E96749',
      '--dsw-alias-chart-tools': '#E3B354',
      '--dsw-alias-chart-system': '#A88C7A',
      '--dsw-alias-trajectory-accent': '#E0A650',

      '--dsw-alias-card-fill': '#24232B',
      '--dsw-alias-card-fill-hover': '#32292F',
      '--dsw-alias-card-tile-fill': 'rgba(255, 215, 160, 0.06)',
      '--dsw-alias-hovercard-bg': '#302C36',
      '--dsw-alias-hovercard-label-primary': '#FFF5E4',
      '--dsw-alias-hovercard-label-secondary': '#E9CEB5',
      '--dsw-alias-hovercard-label-tertiary': '#BA9A85',
      '--dsw-alias-hovercard-state-done': '#F2C46F',
      '--dsw-alias-hovercard-state-error': '#FF8C7B',
      '--dsw-alias-toast-bg': '#302C36',
      '--dsw-alias-toast-label': '#FFF1DB',
      '--dsw-alias-toast-action': '#F9CF75',
      '--dsw-alias-tooltip-bg': '#302C36',
      '--dsw-alias-tooltip-label': '#FFF4DC',
      '--dsw-alias-tooltip-key-bg': 'rgba(255, 231, 188, 0.16)',
      '--dsw-alias-switch-thumb': '#F3E3CE',

      '--dsw-alias-markdown-code-block': '#101116',
      '--dsw-alias-markdown-code-block-banner': '#1D1D25',
      '--dsw-alias-markdown-code-segment-selected': '#34313A',
      '--dsw-alias-markdown-code-segment-unselected': '#16151D',
      '--dsw-alias-markdown-inline-code': '#302A34',
      '--dsw-alias-markdown-placeholder': '#28242F',
      '--dsw-alias-markdown-tag': '#422731',
      '--dsw-alias-markdown-citation': '#382732',
      '--dsw-alias-scrollbar-bg-l1': '#443B47',
      '--dsw-alias-scrollbar-bg-l2': '#584D59',
      '--dsw-alias-scrollbar-hover-l1': '#6B433A',
      '--dsw-alias-scrollbar-hover-l2': '#7A4F43',
      '--dsw-alias-illustration-background': '#2F1B1B',
      '--dsw-alias-illustration-backing': '#412625',
      '--dsw-alias-illustration-detail': '#775246',
      '--dsw-alias-illustration-inset': '#412625',
      '--dsw-alias-illustration-shadow': '#412625',
      '--dsw-alias-illustration-surface': '#3B2423',

      '--dsw-specific-sidebar-fill': '#1E191F',
      '--dsw-specific-sidebar-nav-item-active': '#5E2432',
      '--dsw-specific-sidebar-nav-item-active-accent': '#712735',
      '--dsw-specific-sidebar-nav-item-hover': '#36232D',
      '--dsw-specific-selector': '#352630',
      '--dsw-specific-input-major': '#27262F',
      '--dsw-specific-menu': 'rgba(32, 31, 39, 0.88)',
      '--dsw-alias-menu-group-header-fill': 'rgba(40, 39, 47, 0.96)',
      '--dsw-specific-tip': '#3A2120',
      '--dsw-specific-login-input': '#231415',
      '--dsw-specific-bubble': '#42232C',
      '--dsw-specific-bubble-highlight': '#642C36',
      '--dsw-specific-guide-hero': '#4A2825',
      '--dsw-specific-file-upload-track': 'rgba(0, 0, 0, 0.08)',
      '--dsw-specific-sidebar-right-flash': '#F4CE78',
    }

    // Pair every token explicitly. A missing counterpart is a programming
    // error, so fail loudly during module activation instead of shipping a
    // half-themed switch.
    const TOKENS = {}
    for (const name of Object.keys(LIGHT_TOKENS)) {
      if (typeof DARK_TOKENS[name] !== 'string') throw new Error('[hongyun-kaipan] missing dark token ' + name)
      TOKENS[name] = { light: LIGHT_TOKENS[name], dark: DARK_TOKENS[name] }
    }
    for (const name of Object.keys(DARK_TOKENS)) {
      if (typeof LIGHT_TOKENS[name] !== 'string') throw new Error('[hongyun-kaipan] missing light token ' + name)
    }

    /* ------------------------------------------------------------------ */
    // 左右共用一组轮廓，小尺寸只保留牛角和面部剪影。
    function Bull({ compact = false }) {
      const path = (d, fill) => h('path', { d, fill })
      return h('g', null, ...[false, true].map(flip =>
        h('g', { key: String(flip), transform: flip ? 'translate(400 0) scale(-1 1)' : undefined },
          path('M201 116L159 111Q57 113 23 40Q26 134 122 154L144 207L160 268L174 286H201Z', '#fff1b3'),
          path('M132 166Q113 140 70 157Q92 190 140 182Z', '#ffcb57'),
          path('M201 139L150 153L153 191L178 237H201Z', '#ffbf3e'),
          path('M145 175L181 193L177 203L156 198Z', '#7c1020'),
          path('M201 224L174 219L151 245L159 266H201Z', '#fff2b4'),
          path('M162 239Q177 236 181 253Q164 253 162 239', '#8a1721'),
          !compact && h('g', null,
            path('M23 40Q51 138 156 126L122 154Q28 131 23 40', '#ffb123'),
            path('M38 91Q70 135 133 137L122 154Q64 140 38 91', '#e65b11'),
            path('M122 154L159 111L139 166L159 210L170 224L154 247Z', '#ff8c15'),
            path('M70 157L127 171L140 182Q99 188 70 157', '#f37b10'),
            path('M201 116L159 111L143 157L201 139Z', '#fffad8'),
            path('M201 139L143 157L169 168L201 158Z', '#ffdc69'),
            path('M143 157L182 186L201 158L201 224L183 219L178 193L145 175Z', '#ff9a16'),
            path('M201 158L193 210L201 215Z', '#ffe77c'),
            path('M156 185L174 194L163 193Z', '#fffacd'),
            path('M154 202L178 208L172 220Z', '#cb4214'),
            path('M151 245L160 258L201 263V286H174Z', '#ff9b16'),
            path('M165 266L201 271V275L175 274Z', '#9e2213'),
            path('M201 224L174 219L165 229L201 234Z', '#fffbe1'),
          ),
        ),
      ))
    }

    function BrandMark({ size = 28 }) {
      return h('svg', { className: 'hy-brand-mark', width: size, height: size, viewBox: '0 0 36 36', 'aria-hidden': true },
        h('rect', { width: 36, height: 36, rx: 10, fill: '#e61630' }),
        h('path', { d: 'M0 29L36 14V26Q36 36 26 36H10Q3 36 0 29', fill: '#ba0621' }),
        h('g', { transform: 'translate(0 3) scale(.09)' }, h(Bull, { compact: true })),
      )
    }

    // 为海报单独绘制标题，避免不同系统的粗体合成把笔画连在一起。
    function LimitTitle() {
      return h('svg', { viewBox: '0 0 246 104', className: 'hy-lettering', 'aria-hidden': true },
        h('path', { fill: 'currentColor', fillRule: 'evenodd', d: [
          'M6 5L23 14L17 27L0 17Z M4 32L21 42L15 54L0 44Z M10 59L23 63L13 99H0Z',
          'M26 7H56V43H39L38 51H57L54 91L47 99H27L25 86H40L42 64H23L27 31H42V20H25Z',
          'M62 3H76V24L93 5L104 14L80 38L76 34V43H103V56H88L104 87L95 99L76 62V81L85 76L89 89L62 102V56H58V43H62Z',
          'M128 2L142 6L133 30V100H119V51L111 60L108 40Z',
          'M169 3H185L188 11H213V23H142V11H172Z',
          'M146 27H208V54H146Z M160 38V43H194V38Z',
          'M140 58H214V76H202V67H152V76H140Z M155 71H199V81H186V94L180 100H158L156 88H171V81H155Z',
          'M224 5H246L239 69H225Z M223 78H241V97H223Z',
        ].join(' ') }),
      )
    }

    function Sunrise() {
      return h('svg', { className: 'hy-sun', viewBox: '0 0 400 350', 'aria-hidden': true },
        h('defs', null,
          h('linearGradient', { id: 'hy-sunrise', x2: '0%', y2: '100%' },
            h('stop', { stopColor: '#ffae36' }),
            h('stop', { offset: '1', stopColor: '#fa2831', stopOpacity: 0 }),
          ),
        ),
        h('circle', { cx: 200, cy: 169, r: 148, fill: 'url(#hy-sunrise)' }),
        ...[155, 164].map(r => h('circle', { key: r, cx: 200, cy: 169, r, fill: 'none', stroke: '#ffce71', opacity: .45, strokeWidth: .7 })),
        h('path', { d: 'M200 40Q202 67 222 69Q202 70 200 96Q198 70 178 69Q198 67 200 40', fill: '#fff9bb', className: 'hy-glint' }),
        h('g', { className: 'hy-bull' }, h(Bull)),
        ...[[44,212,9],[98,252,6],[335,216,12],[362,197,4],[287,52,6],[112,74,4]].map(([x,y,r]) =>
          h('path', { key: x, transform: 'translate(' + x + ' ' + y + ') scale(' + r + ')', fill: '#ffe88a',
            d: 'M0 -1Q.1 -.1 .8 0Q.1 .1 0 1Q-.1 .1 -.8 0Q-.1 -.1 0 -1' })),
      )
    }

    function MarketSky() {
      return h('svg', { className: 'hy-sky', viewBox: '0 0 1000 500', preserveAspectRatio: 'none', 'aria-hidden': true },
        h('path', { d: 'M0 484L1000 180V500H0Z', fill: '#ff4627', opacity: .45 }),
        h('path', { d: 'M0 500L1000 246V500Z', fill: '#9c001b', opacity: .65 }),
        ...[430,458,472,481,487].map(y => h('path', { key: y, d: 'M0 '+y+'L1000 '+(y-222), stroke: '#ffb54f', opacity: .38, fill: 'none' })),
        ...[439,426,433,406,393,400,366,341,360,326,298,285,244,265,228,184,143,165,109,80].map((y,i) =>
          h('g', { key: i, className: 'hy-candle', style: { animationDelay: i * 48 + 'ms' },
            stroke: '#ffc863', opacity: .48, fill: i % 4 === 2 ? 'none' : '#ff933b' },
            h('path', { d: 'M'+(20+i*51)+' '+(y-20)+'v110' }),
            h('rect', { x: 7+i*51, y, width: 26, height: 66 }),
          )),
        h('path', { className: 'hy-trend', pathLength: 1, d: 'M-10 485L165 439L208 455L394 380L445 405L547 338L603 367L717 322L796 337L903 251L934 267L1010 182', fill: 'none', stroke: '#ffdb7d', strokeWidth: 2 }),
      )
    }

    /* Entrancing opening: one shared store so Settings can replay it.     */
    /* ------------------------------------------------------------------ */

    let introState = { open: true, round: 0 }
    const introListeners = new Set()
    function getIntroSnapshot() { return introState }
    function subscribeIntro(listener) {
      introListeners.add(listener)
      return () => { introListeners.delete(listener) }
    }
    function emitIntro() {
      for (const listener of [...introListeners]) {
        try { listener() } catch { /* a stale subscriber must not break the overlay */ }
      }
    }
    function dismissIntro() {
      if (!introState.open) return
      introState = { ...introState, open: false }
      emitIntro()
    }
    function replayIntro() {
      introState = { open: true, round: introState.round + 1 }
      emitIntro()
    }

    function prefersReducedMotion() {
      try {
        return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
          && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      } catch {
        return false
      }
    }

    function IntroOverlay({ t, onDone }) {
      const reduced = prefersReducedMotion()
      const [leaving, setLeaving] = React.useState(null)
      const leavingRef = React.useRef(false)
      const skipTimer = React.useRef(0)

      const skip = React.useCallback(() => {
        if (leavingRef.current) return
        leavingRef.current = true
        setLeaving('skip')
        window.clearTimeout(skipTimer.current)
        skipTimer.current = window.setTimeout(onDone, INTRO_SKIP_MS)
      }, [onDone])

      React.useEffect(() => {
        if (reduced) {
          const end = window.setTimeout(onDone, INTRO_REDUCED_MS)
          return () => { window.clearTimeout(end); window.clearTimeout(skipTimer.current) }
        }
        const fade = window.setTimeout(() => {
          if (leavingRef.current) return
          leavingRef.current = true
          setLeaving('auto')
        }, INTRO_FADE_AT)
        const end = window.setTimeout(onDone, INTRO_TOTAL)
        return () => {
          window.clearTimeout(fade)
          window.clearTimeout(end)
          window.clearTimeout(skipTimer.current)
        }
      }, [reduced, onDone])

      React.useEffect(() => {
        const onKey = event => { if (event.key === 'Escape') skip() }
        window.addEventListener('keydown', onKey, true)
        return () => { window.removeEventListener('keydown', onKey, true) }
      }, [skip])

      const title = t('title')
      const rootClass = 'hy-intro' + (reduced ? ' hy-intro--static' : '')
        + (leaving ? ' is-leaving' : '') + (leaving === 'skip' ? ' is-skipping' : '')
      return h('div', { className: rootClass, onClick: skip, role: 'dialog', 'aria-label': t('introLabel') },
        h(MarketSky),
        h('div', { className: 'hy-mast' }, h(BrandMark, { size: 30 }), t('brand')),
        h('div', { className: 'hy-stage' },
          h(Sunrise),
          h('div', { className: 'hy-copy' },
            h('div', { className: 'hy-title' + (title === ZH.title ? '' : ' hy-en') }, title === ZH.title ? h(LimitTitle) : title),
            h('div', { className: 'hy-wish' }, t('tagline')),
          ),
        ),
        h('button', { type: 'button', className: 'hy-intro__skip', onClick: skip }, t('skip'), h('span', null, 'Esc')),
      )
    }

    function IntroHost({ t, useDocumentPortal }) {
      const state = React.useSyncExternalStore(subscribeIntro, getIntroSnapshot, getIntroSnapshot)
      // shell.overlay sits inside the frame's stacking context, beneath the
      // Settings modal. Mount the opening in the application's document portal
      // so replaying it from Settings (or a dialog) really is full-screen.
      const DocumentPortal = useDocumentPortal()
      if (!state.open) return null
      return h(DocumentPortal, null, h(IntroOverlay, { key: state.round, t, onDone: dismissIntro }))
    }

    /* ------------------------------------------------------------------ */
    /* Settings row and brand slots                                        */
    /* ------------------------------------------------------------------ */

    function ReplayGlyph() {
      return h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M3.3 8a4.7 4.7 0 1 0 1.4-3.4M3 2.8v2.9h2.9',
          stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
        }))
    }

    function SettingsCard({ t }) {
      return h('div', { className: 'hy-settings' },
        h('div', { className: 'hy-settings__row' },
          h('div', { className: 'hy-settings__lead' },
            h(BrandMark, { size: 34 }),
            h('div', { className: 'hy-settings__copy' },
              h('div', { className: 'hy-settings__title' }, t('settingsTitle')),
              h('div', { className: 'hy-settings__desc' }, t('settingsDescription')),
              h('div', { className: 'hy-settings__status' },
                h('i', { className: 'hy-settings__dot', 'aria-hidden': true }),
                t('settingsStatus'),
              ),
            ),
          ),
          h('button', {
            type: 'button', className: 'hy-settings__replay', onClick: replayIntro,
            'aria-label': t('replayAria'),
          }, h(ReplayGlyph), t('replay')),
        ),
        h('div', { className: 'hy-settings__hint' }, t('settingsHint')),
      )
    }

    function BrandSlot({ size }) {
      return h(BrandMark, { size: typeof size === 'number' && size > 0 ? size : 24 })
    }

    function HeroBrandSlot({ size }) {
      return h(BrandMark, { size: typeof size === 'number' && size > 0 ? size : 32 })
    }

    /* ------------------------------------------------------------------ */
    /* Skin stylesheet — all selectors are owned .hy-* classes.            */
    /* ------------------------------------------------------------------ */

    const CSS = `
.hy-intro {
  position: fixed;
  inset: 0;
  z-index: 12000;
  overflow: hidden;
  user-select: none;
  -webkit-app-region: no-drag;
  background: radial-gradient(ellipse at 68% 45%, #ff4821, #e81726 48%, #ac001e 100%);
  font-family: "Microsoft YaHei UI", "PingFang SC", sans-serif;
  color: #fff5cc;
}
.hy-sky { position: absolute; inset: 0; width: 100%; height: 100%; }
.hy-mast, .hy-intro__skip {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 10px;
  top: 5%;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: .1em;
}
.hy-mast { left: 5%; }
.hy-mast svg { border: 1px solid #ffdd8299; border-radius: 10px; }
.hy-intro__skip {
  right: 5%;
  background: #86001955;
  color: inherit;
  border: 1px solid #ffefd577;
  border-radius: 24px;
  padding: 7px 14px;
  font-size: 13px;
  cursor: pointer;
}
.hy-intro__skip span { font: 12px monospace; opacity: .8; }
.hy-intro__skip:hover { background: #84021b; }
.hy-intro__skip:focus-visible { outline: 2px solid white; }
.hy-stage {
  position: absolute;
  inset: 0;
  margin: auto;
  width: min(86vw, 165vh);
  height: fit-content;
  display: flex;
  flex-direction: row-reverse;
  align-items: center;
  font-size: min(1vw, 1.92vh);
}
.hy-sun { width: 46%; overflow: visible; transform: translateY(4%); }
.hy-copy { width: 54%; animation: hy-arrive .6s .26s cubic-bezier(.2,.85,.3,1) both; }
.hy-title {
  width: max-content;
  font-size: 16em;
  line-height: 1.22;
  letter-spacing: -.045em;
  font-weight: 1000;

  transform: skew(-9deg) rotate(-5deg);
  transform-origin: left bottom;
  color: #fff5ce;
  text-shadow: 0 .045em #ffad37, 0 .085em #b9071a;
  white-space: nowrap;
}
.hy-lettering { display: block; width: 2.46em; filter: drop-shadow(0 .04em #ffad37) drop-shadow(0 .04em #b9071a); }
.hy-title.hy-en { font: 700 8.3em/1.5 Arial, sans-serif; letter-spacing: 0; }
.hy-wish {
  display: flex;
  align-items: center;
  gap: .7em;
  font-weight: 700;
  font-size: 2.05em;
  letter-spacing: .22em;
  margin: 1.5em 0 0 .8em;
  white-space: nowrap;
}
.hy-wish::before { content: ''; width: 2em; height: .18em; background: #ffdb75; }
.hy-en + .hy-wish { letter-spacing: .04em; }
.hy-bull { transform-origin: center; animation: hy-charge .9s cubic-bezier(.18,.84,.24,1.1) both; }
.hy-glint { transform-origin: 200px 69px; animation: hy-flash .75s .84s both; }
.hy-candle { transform-box: fill-box; transform-origin: bottom; animation: hy-rise .5s ease-out both; }
.hy-trend { stroke-dasharray: 1; animation: hy-draw 1.15s .38s ease-out both; }
.hy-intro.is-leaving { animation: hy-intro-out 0.56s ease both; pointer-events: none; }
.hy-intro.is-skipping { animation-duration: .18s; }
@keyframes hy-rise { from { transform: scaleY(0); } }
@keyframes hy-draw { from { stroke-dashoffset: 1; } }
@keyframes hy-arrive { from { opacity: 0; transform: translate(-8%, 12%); } }
@keyframes hy-charge { from { opacity: 0; transform: translateY(24px) scale(.68); } }
@keyframes hy-flash { from { transform: scale(0); } 65% { transform: scale(1.4); } }
@keyframes hy-intro-out { to { opacity: 0; } }
@media (max-aspect-ratio: 1/1) {
  .hy-sky { mask-image: linear-gradient(transparent 30%, #0003 57%, #0002 82%, black); }
  .hy-stage { flex-direction: column; width: 100%; font-size: min(1.75vw, 1.19vh); }
  .hy-sun { width: 41em; }
  .hy-copy { width: 44em; }
  .hy-mast { font-size: min(12px, 3.3vw); letter-spacing: 0; }
  .hy-intro__skip span { display: none; }
  .hy-wish { justify-content: center; margin-left: 0; }
  .hy-wish::before { display: none; }
}
.hy-intro--static, .hy-intro--static * { animation: none !important; }

.hy-settings {
  box-sizing: border-box;
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 14px;
  background: linear-gradient(115deg, color-mix(in srgb, #ff3142 9%, transparent), transparent 70%), var(--dsw-alias-card-fill);
  color: var(--dsw-alias-label-primary);
}
.hy-settings__row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.hy-settings__lead { display: flex; align-items: flex-start; gap: 12px; min-width: 0; flex: 1 1 260px; }
.hy-settings__lead > .hy-brand-mark { flex: none; margin-top: 1px; }
.hy-settings__copy { min-width: 0; }
.hy-settings__title { font-size: 14px; font-weight: 500; line-height: 22px; color: var(--dsw-alias-label-primary); }
.hy-settings__desc { margin-top: 2px; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.hy-settings__status { display: flex; align-items: center; gap: 6px; margin-top: 5px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
.hy-settings__dot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary) 16%, transparent); }
.hy-settings__replay {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  box-sizing: border-box;
  min-height: 32px;
  padding: 5px 13px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-on-color);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
}
.hy-settings__replay:hover { background: var(--dsw-alias-button-primary-hover); transform: translateY(-1px); box-shadow: 0 4px 14px color-mix(in srgb, var(--dsw-alias-button-primary-fill) 26%, transparent); }
.hy-settings__replay:active { transform: translateY(0); }
.hy-settings__replay:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px; }
.hy-settings__hint { margin-top: 8px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }

@media (prefers-reduced-motion: reduce) {
  .hy-intro, .hy-intro *, .hy-intro *::before, .hy-intro *::after { animation: none !important; transition: none !important; }
  .hy-intro__skip:hover, .hy-settings__replay:hover { transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .hy-settings__replay { transition: none; }
}
`

    /* ------------------------------------------------------------------ */
    /* Client entry                                                        */
    /* ------------------------------------------------------------------ */

    return {
      inject: ['slots', 'theme', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.theme.overrideTokens(PACKAGE, TOKENS), 'hongyun-kaipan: theme tokens')
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'hongyun-kaipan: locale dictionaries')

        ctx.effect(() => {
          if (typeof document === 'undefined') return () => {}
          const style = document.createElement('style')
          style.dataset.hySkin = 'styles'
          style.textContent = CSS
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'hongyun-kaipan: styles')

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'hongyun-kaipan.intro', order: 1300, locale: NS,
        }, IntroHost))

        ctx.slots.inject('settings.general.item', () => ctx.slots.register({
          name: 'settings.general.item', id: 'hongyun-kaipan', order: 12, locale: NS,
        }, SettingsCard))

        ctx.slots.inject('sidebar.brand.mark', () => ctx.slots.register({
          // Shadowing rank is ascending: -1 renders instead of the shipped 0.
          name: 'sidebar.brand.mark', priority: -1,
        }, BrandSlot))

        ctx.slots.inject('conversation.hero.brand.mark', () => ctx.slots.register({
          name: 'conversation.hero.brand.mark',
        }, HeroBrandSlot))
      },
    }
  },
})

