import { DrawType } from '@app/core/map-ol/enums/drawType';

export const SearchWidgetConfig = {
  typeOfSearch: {
    attributes: "search-attributes",
    spatial: "search-spatial"
  },
  shapeTypes: {
    rectangle: DrawType.BOX,
    circle: DrawType.CIRCLE,
    radius: DrawType.CIRCLE_RADIUS,
    changeRadius: DrawType.CIRCLE_CHANGE_RADIUS,
    freehand: DrawType.POLYGON_FREEHAND,
  },
  notShowingFields: ["StatusUpdAt", "CreatedAt", "UpdatedAt", "ObjectId", "Status"]
}