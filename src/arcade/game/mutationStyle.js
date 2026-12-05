/**
 * The 24 mutations.
 *
 * `fx` picks one of the hand-drawn pixel effect families in mutationFx.js.
 * The four-colour palette is [base, accent, highlight, shade] and also colours
 * the tray border and the result badge.
 */
export const MUTATION_STYLE = {
  tailwind: { fx: 'wind', palette: ['#d7ffb0', '#ffd04a', '#ffffff', '#6b9a3a'] },
  sunbeam: { fx: 'sun', palette: ['#fff4b0', '#ffd04a', '#ffffff', '#c7791f'] },
  goldenhour: { fx: 'golden', palette: ['#ffe08a', '#ff9a55', '#fff4b0', '#8a4a0c'] },

  drizzle: { fx: 'rain', palette: ['#8eeae8', '#58a0f7', '#ffffff', '#1f7f9e'] },
  downpour: { fx: 'downpour', palette: ['#58a0f7', '#2f6fe0', '#d8f4ff', '#16307f'] },
  monsoon: { fx: 'monsoon', palette: ['#49bcd1', '#58a0f7', '#bff6ff', '#1f7f9e'] },

  flurry: { fx: 'snow', palette: ['#bff6ff', '#ffffff', '#d9f6ff', '#49bcd1'] },
  frostbite: { fx: 'frost', palette: ['#8eeae8', '#ffffff', '#d9f6ff', '#1f7f9e'] },
  blizzard: { fx: 'blizzard', palette: ['#d9f6ff', '#8eeae8', '#ffffff', '#58a0f7'] },

  haze: { fx: 'mist', palette: ['#a3a7bb', '#d0d3df', '#ffffff', '#515469'] },
  phantom: { fx: 'ghost', palette: ['#c9b6ff', '#8a45d8', '#ffffff', '#2a0a4a'] },
  whiteout: { fx: 'whiteout', palette: ['#ffffff', '#d0d3df', '#bff6ff', '#7d8198'] },

  static: { fx: 'noise', palette: ['#b98cff', '#ffffff', '#e2bcff', '#5a2ea8'] },
  thunderclap: { fx: 'bolt', palette: ['#ffe066', '#ffffff', '#b98cff', '#8a4a0c'] },
  supercell: { fx: 'storm', palette: ['#8a45d8', '#ffe066', '#ffffff', '#2a0a4a'] },

  dustdevil: { fx: 'spiral', palette: ['#ff9a55', '#ffd04a', '#fff4b0', '#8a4a0c'] },
  mirage: { fx: 'heat', palette: ['#ffd04a', '#ff9a55', '#ffffff', '#c7791f'] },
  haboob: { fx: 'sand', palette: ['#c7791f', '#ff9a55', '#ffd04a', '#5c2a06'] },

  starfall: { fx: 'star', palette: ['#ffffff', '#c9b6ff', '#ff9ae0', '#5a2ea8'] },
  polar: { fx: 'aurora', palette: ['#8eeae8', '#ff9ae0', '#c9b6ff', '#1f7f9e'] },
  voidwave: { fx: 'void', palette: ['#b98cff', '#2a0a4a', '#ff9ae0', '#5a2ea8'] },

  shootingstar: { fx: 'comet', palette: ['#ffd04a', '#ffffff', '#ff9a55', '#8a4a0c'] },
  impact: { fx: 'burst', palette: ['#ff7a3d', '#ffd04a', '#ffffff', '#a01845'] },
  extinction: { fx: 'meteor', palette: ['#c74e1f', '#ff3355', '#ffd04a', '#5c0f24'] },
};
