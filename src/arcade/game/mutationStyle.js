/**
 * Every mutation owns an effect family and a fixed pixel palette. The effect
 * family is drawn as hard pixels by mutationFx.js; the palette also colours
 * the tray border and the result badge.
 */
export const MUTATION_STYLE = {
  tailwind: { fx: 'wind', palette: ['#d7ffb0', '#ffd04a', '#ffffff'] },
  sunbeam: { fx: 'sun', palette: ['#fff4b0', '#ffd04a', '#ffffff'] },

  haze: { fx: 'mist', palette: ['#a3a7bb', '#d0d3df', '#ffffff'] },
  phantom: { fx: 'ghost', palette: ['#c9b6ff', '#8a45d8', '#ffffff'] },
  whiteout: { fx: 'whiteout', palette: ['#ffffff', '#d0d3df', '#bff6ff'] },

  drizzle: { fx: 'rain', palette: ['#8eeae8', '#58a0f7', '#ffffff'] },
  downpour: { fx: 'downpour', palette: ['#58a0f7', '#2f6fe0', '#d8f4ff'] },
  monsoon: { fx: 'monsoon', palette: ['#49bcd1', '#58a0f7', '#bff6ff'] },

  dustdevil: { fx: 'spiral', palette: ['#ff9a55', '#ffd04a', '#fff4b0'] },
  mirage: { fx: 'heat', palette: ['#ffd04a', '#ff9a55', '#ffffff'] },
  haboob: { fx: 'sand', palette: ['#c7791f', '#ff9a55', '#ffd04a'] },

  flurry: { fx: 'snow', palette: ['#bff6ff', '#ffffff', '#8eeae8'] },
  frostbite: { fx: 'frost', palette: ['#8eeae8', '#ffffff', '#d9f6ff'] },
  blizzard: { fx: 'blizzard', palette: ['#d9f6ff', '#8eeae8', '#ffffff'] },

  sleet: { fx: 'hail', palette: ['#a8dcff', '#ffffff', '#d8f4ff'] },
  icestorm: { fx: 'shard', palette: ['#bfeaff', '#a8dcff', '#ffffff'] },
  glacier: { fx: 'frost', palette: ['#8eeae8', '#2450b0', '#d9f6ff'] },

  static: { fx: 'noise', palette: ['#b98cff', '#ffffff', '#e2bcff'] },
  thunderclap: { fx: 'bolt', palette: ['#ffe066', '#ffffff', '#b98cff'] },
  supercell: { fx: 'storm', palette: ['#8a45d8', '#ffe066', '#ffffff'] },

  starfall: { fx: 'star', palette: ['#ffffff', '#c9b6ff', '#ff9ae0'] },
  polar: { fx: 'aurora', palette: ['#8eeae8', '#ff9ae0', '#c9b6ff'] },
  voidwave: { fx: 'void', palette: ['#b98cff', '#2a0a4a', '#ff9ae0'] },

  gust: { fx: 'wind', palette: ['#d8d0ff', '#9b8fc4', '#ffffff'] },
  cyclone: { fx: 'spiral', palette: ['#9b8fc4', '#ffffff', '#c9b6ff'] },
  vortex: { fx: 'spiral', palette: ['#8a45d8', '#c9b6ff', '#ffffff'] },

  shootingstar: { fx: 'comet', palette: ['#ffd04a', '#ffffff', '#ff9a55'] },
  impact: { fx: 'burst', palette: ['#ff7a3d', '#ffd04a', '#ffffff'] },
  extinction: { fx: 'meteor', palette: ['#c74e1f', '#ff3355', '#ffd04a'] },

  refraction: { fx: 'prism', palette: ['#8eeae8', '#ff9ae0', '#ffffff'] },
  spectrum: { fx: 'prism', palette: ['#ffd04a', '#58cf7f', '#58a0f7'] },
  prismatic: { fx: 'prism', palette: ['#ff9ae0', '#8eeae8', '#ffffff'] },

  cinder: { fx: 'ember', palette: ['#ff7a3d', '#ffd04a', '#fff4b0'] },
  magma: { fx: 'lava', palette: ['#ff5a2a', '#ffd04a', '#fff4b0'] },
  caldera: { fx: 'burst', palette: ['#ff3355', '#ff9a55', '#ffd04a'] },

  flare: { fx: 'flare', palette: ['#ffe066', '#ff9a55', '#ffffff'] },
  corona: { fx: 'flare', palette: ['#fff4b0', '#ffe066', '#ffffff'] },
  solarwind: { fx: 'wind', palette: ['#ffd04a', '#ffffff', '#ff9a55'] },

  crimson: { fx: 'eclipse', palette: ['#ff3355', '#ffb3c0', '#ffffff'] },
  bloodtide: { fx: 'tide', palette: ['#a01845', '#ff3355', '#ffb3c0'] },
  redeclipse: { fx: 'eclipse', palette: ['#ff3355', '#5c0f24', '#ffb3c0'] },

  starburst: { fx: 'star', palette: ['#ffffff', '#ffd04a', '#ff9ae0'] },
  hypernova: { fx: 'burst', palette: ['#ff9ae0', '#ffffff', '#ffd04a'] },
  bigbang: { fx: 'burst', palette: ['#ffffff', '#ff9ae0', '#ffd04a'] },
};
