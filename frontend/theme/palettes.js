export const PALETTES = [
  {
    "key": "soki",
    "light": {
      "primary": "#006491",
      "tertiary": "#735c00",
      "surface": "#e4e9ef"
    },
    "dark": {
      "primary": "#8aceff",
      "tertiary": "#e9c349",
      "surface": "#1b2c38"
    }
  },
  {
    "key": "mint",
    "light": {
      "primary": "#006b5d",
      "tertiary": "#795900",
      "surface": "#e3eae6"
    },
    "dark": {
      "primary": "#56dbc5",
      "tertiary": "#f0c04f",
      "surface": "#202c2a"
    }
  },
  {
    "key": "forest",
    "light": {
      "primary": "#006d42",
      "tertiary": "#88520a",
      "surface": "#e4eae3"
    },
    "dark": {
      "primary": "#77daa1",
      "tertiary": "#ffb86e",
      "surface": "#222c25"
    }
  },
  {
    "key": "citrus",
    "light": {
      "primary": "#785a00",
      "tertiary": "#006a60",
      "surface": "#f0e7dc"
    },
    "dark": {
      "primary": "#f6be2b",
      "tertiary": "#6fd8c8",
      "surface": "#2f291d"
    }
  },
  {
    "key": "sunset",
    "light": {
      "primary": "#a93715",
      "tertiary": "#7e5700",
      "surface": "#f7e4e0"
    },
    "dark": {
      "primary": "#ffb5a0",
      "tertiary": "#fdbb3e",
      "surface": "#372622"
    }
  },
  {
    "key": "crimson",
    "light": {
      "primary": "#bd0d1d",
      "tertiary": "#8e4e14",
      "surface": "#f4e5e3"
    },
    "dark": {
      "primary": "#ffb3ad",
      "tertiary": "#ffb780",
      "surface": "#352625"
    }
  },
  {
    "key": "rose",
    "light": {
      "primary": "#b71656",
      "tertiary": "#6f3cd1",
      "surface": "#f5e4e6"
    },
    "dark": {
      "primary": "#ffb1c2",
      "tertiary": "#d2bcff",
      "surface": "#352629"
    }
  },
  {
    "key": "lavender",
    "light": {
      "primary": "#5d3fe0",
      "tertiary": "#9b3f5a",
      "surface": "#ebe6f0"
    },
    "dark": {
      "primary": "#c9bfff",
      "tertiary": "#ffb1c2",
      "surface": "#2a2836"
    }
  },
  {
    "key": "midnight",
    "light": {
      "primary": "#4c4dcc",
      "tertiary": "#006876",
      "surface": "#eae6f2"
    },
    "dark": {
      "primary": "#c1c1ff",
      "tertiary": "#60d6eb",
      "surface": "#28283e"
    }
  },
  {
    "key": "sand",
    "light": {
      "primary": "#8b5000",
      "tertiary": "#3d692e",
      "surface": "#f8e5d6"
    },
    "dark": {
      "primary": "#ffb871",
      "tertiary": "#a2d48d",
      "surface": "#34281c"
    }
  },
  {
    "key": "graphite",
    "light": {
      "primary": "#566066",
      "tertiary": "#546069",
      "surface": "#e9e8e8"
    },
    "dark": {
      "primary": "#bec8d0",
      "tertiary": "#bcc8d3",
      "surface": "#282a2c"
    }
  }
];

export const DEFAULT_PALETTE = "graphite";
export const isPalette = (key) => key === "custom" || PALETTES.some((p) => p.key === key);
