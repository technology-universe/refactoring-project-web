import { Fill, RegularShape, Stroke, Style, Circle } from 'ol/style';

const DEFAULT_FILL = new Fill({
  color: 'rgba(0, 0, 255, 0)',
});

const DEFAULT_MULTI_HIGHLIGHT_LAYER_FILL = new Fill({
  color: 'rgba(0, 255, 0, 0.3)',
});

const DEFAULT_SINGLE_HIGHLIGHT_MODIFY_FEATURE_FILL = new Fill({
  color: 'rgba(255, 255, 255, 1)',
});

const DEFAULT_STROKE = new Stroke({
  color: 'rgba(0, 0, 255, 1)',
  width: 2,
});

const DEFAULT_MULTI_HIGHLIGHT_LAYER_STROKE = new Stroke({
  color: 'rgba(0, 255, 0, 1)',
  width: 2,
});

const DEFAULT_REGULAR_SHAPE = new RegularShape({
  fill: DEFAULT_FILL,
  stroke: DEFAULT_STROKE,
  radius: 25 / Math.SQRT2,
  radius2: 25,
  points: 4,
  angle: 0,
  scale: [0.75, 1],
});

const DEFAULT_SINGLE_HIGHLIGHT_MODIFY_FEATURE_REGULARSHAPE = new RegularShape({
  fill: DEFAULT_SINGLE_HIGHLIGHT_MODIFY_FEATURE_FILL,
  stroke: DEFAULT_STROKE,
  radius: 25 / Math.SQRT2,
  radius2: 25,
  points: 4,
  angle: 0,
  scale: [0.75, 1],
});

export const DEFAULT_VECTOR_LAYER_STYLE = new Style({
  image: DEFAULT_REGULAR_SHAPE,
  fill: DEFAULT_FILL,
  stroke: DEFAULT_STROKE,
});

export const DEFAULT_USER_POSITION_LAYER_STYLE = new Style({
  image: new Circle({
    radius: 6,
    fill: new Fill({
      color: '#3399CC',
    }),
    stroke: new Stroke({
      color: '#fff',
      width: 2,
    }),
  }),
});

export const DEFAULT_SINGLE_HIGHLIGHT_LAYER_STYLE = new Style({
  image: DEFAULT_REGULAR_SHAPE,
  fill: null,
  stroke: DEFAULT_STROKE,
});

export const DEFAULT_MULTI_HIGHLIGHT_LAYER_STYLE = new Style({
  fill: DEFAULT_MULTI_HIGHLIGHT_LAYER_FILL,
  stroke: DEFAULT_MULTI_HIGHLIGHT_LAYER_STROKE,
  image: new Circle({
    radius: 7,
    fill: DEFAULT_MULTI_HIGHLIGHT_LAYER_FILL,
    stroke: DEFAULT_MULTI_HIGHLIGHT_LAYER_STROKE
  })
});

export const DEFAULT_DRAW_LAYER_STYLE = new Style({
  fill: new Fill({
    color: 'rgba(196, 229, 255, 0.3)',
  }),
  stroke: new Stroke({
    color: 'rgba(0, 143, 255, 1)',
    width: 2,
  }),
  image: new Circle({
    radius: 7,
    fill: new Fill({
      color: 'red',
    }),
    stroke: new Stroke({
      color: 'rgba(0, 0, 0, 1)',
      width: 2,
    })
  })
});

export const DEFAULT_DRAW_EXIST_LAYER_STYLE = new Style({
  image: new Circle({
    radius: 7,
    fill: new Fill({
      color: 'green',
    })
  })
});

export const DEFAULT_SINGLE_HIGHLIGHT_MODIFY_FEATURE_STYLE = new Style({
  image: DEFAULT_SINGLE_HIGHLIGHT_MODIFY_FEATURE_REGULARSHAPE,
  fill: DEFAULT_FILL,
  stroke: DEFAULT_STROKE,
});

export const DEFAULT_MEASURE_FEATURE_STYLE = new Style({
  fill: new Fill({
    color: 'rgb(255, 204, 51, 0.2)',
  }),
  stroke: new Stroke({
    color: 'rgb(255, 204, 51)',
    width: 2,
  }),
  image: new Circle({
    radius: 7,
    fill: new Fill({
      color: 'rgb(255, 204, 51)',
    }),
  }),
});

export const DEFAULT_MEASURE_DRAW_STYLE = new Style({
  fill: new Fill({
    color: 'rgba(255, 204, 51, 0.2)',
  }),
  stroke: new Stroke({
    color: 'rgba(0, 0, 0, 0.5)',
    lineDash: [10, 10],
    width: 2,
  }),
  image: new Circle({
    radius: 5,
    stroke: new Stroke({
      color: 'rgba(0, 0, 0, 0.7)',
    }),
    fill: new Fill({
      color: 'rgba(255, 255, 255, 0.2)',
    }),
  }),
});