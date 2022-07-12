export enum DrawType {
  POINT = 'Point',
  LINE_STRING = 'LineString',
  LINEAR_RING = 'LinearRing',
  POLYGON = 'Polygon',
  MULTI_POINT = 'MultiPoint',
  MULTI_LINE_STRING = 'MultiLineString',
  MULTI_POLYGON = 'MultiPolygon',
  GEOMETRY_COLLECTION = 'GeometryCollection',
  CIRCLE = 'Circle',
  BOX = 'Box', // (Circle + createBox)
  CIRCLE_RADIUS = 'CircleRadius', // (Circle + radius)
  CIRCLE_CHANGE_RADIUS = 'CircleChangeRadius', // (Circle + change input radius)
  POLYGON_FREEHAND = 'PolygonFreehand', // (Polygon + freehand: true)
}
