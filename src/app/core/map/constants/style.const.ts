import { Fill, RegularShape, Stroke, Style, Circle, Icon } from 'ol/style';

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

// Style: Mặc định hệ thống
export const DEFAULT_STYLE = new Style();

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

export const DEFAULT_SINGLE_HIGHLIGHT_LOG_LAYER_STYLE = new Style({
  image: new Icon({
    src: 'assets/icon-layer/new/marker.png',
  }),
  fill: DEFAULT_MULTI_HIGHLIGHT_LAYER_FILL,
  stroke: DEFAULT_STROKE,
});

export const DEFAULT_MULTI_HIGHLIGHT_LAYER_STYLE = new Style({
  fill: DEFAULT_MULTI_HIGHLIGHT_LAYER_FILL,
  stroke: DEFAULT_MULTI_HIGHLIGHT_LAYER_STROKE,
  image: new Circle({
    radius: 7,
    fill: DEFAULT_MULTI_HIGHLIGHT_LAYER_FILL,
    stroke: DEFAULT_MULTI_HIGHLIGHT_LAYER_STROKE,
  }),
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
    }),
  }),
});

export const DEFAULT_DRAW_EXIST_LAYER_STYLE = new Style({
  fill: new Fill({
    color: 'rgba(0, 255, 0, 0.3)',
  }),
  stroke: new Stroke({
    color: 'rgba(0, 255, 0, 1)',
    width: 2,
  }),
  image: new Circle({
    radius: 7,
    fill: new Fill({
      color: 'green',
    }),
  }),
});

export const DEFAULT_DRAW_FOCUS_LAYER_STYLE = new Style({
  fill: new Fill({
    color: 'rgba(255, 255, 0, 0.3)',
  }),
  stroke: new Stroke({
    color: 'rgba(255, 255, 0, 1)',
    width: 4,
  }),
  // image: new Circle({
  //   radius: 10,
  //   fill: new Fill({
  //     color: 'rgba(255, 255, 0, 1)',
  //   }),
  // }),
  image: new Icon({
    src: 'assets/icon-layer/new/focus.png',
  }),
});

// Style: Thao tác chỉnh sửa vị trí điểm
export const STYLE_SINGLE_HIGHLIGHT_MODIFY_FEATURE = new Style({
  image: DEFAULT_SINGLE_HIGHLIGHT_MODIFY_FEATURE_REGULARSHAPE,
  fill: DEFAULT_FILL,
  stroke: DEFAULT_STROKE,
});

// Style: Thao tác vẽ đo đạc
export const STYLE_MEASURE_DRAW = new Style({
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

// Style: Kết quả thao tác vẽ đo đạc
export const STYLE_MEASURE_FEATURE = new Style({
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

// Style: Điểm, đường khảo sát hiện trường
export const STYLE_TRACKING_SURVEY = new Style({
  fill: new Fill({
    color: 'rgba(0, 200, 0, 0.7)',
  }),
  stroke: new Stroke({
    color: 'rgba(0, 200, 0, 0.7)',
    width: 2,
  }),
  image: new Circle({
    radius: 5,
    stroke: new Stroke({
      color: 'rgba(255, 255, 255, 0.7)',
    }),
    fill: new Fill({
      color: 'rgba(0, 200, 0, 0.7)',
    }),
  }),
});

// Style: Điểm bắt đầu khảo sát hiện trường
export const STYLE_TRACKING_SURVEY_START_POINT = new Style({
  image: new Circle({
    radius: 10,
    stroke: new Stroke({
      color: 'rgba(0, 0, 200, 1)',
    }),
    fill: new Fill({
      color: 'rgba(0, 0, 200, 1)',
    }),
  }),
  zIndex: 1000,
});

// Style: Điểm kết thúc khảo sát hiện trường
export const STYLE_TRACKING_SURVEY_END_POINT = new Style({
  image: new Circle({
    radius: 10,
    stroke: new Stroke({
      color: 'rgba(200, 0, 0, 1)',
    }),
    fill: new Fill({
      color: 'rgba(200, 0, 0, 1)',
    }),
  }),
  zIndex: 1000,
});
