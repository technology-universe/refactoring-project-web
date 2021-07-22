export const SearchWidgetConfig = { 
  typeOfSearch: {
    attributes: "search-attributes",
    spatial: "search-spatial"
  },
  typeOfSearchSpatial: {
    rectangle: "rectangle",
    circle: "circle",
    lasso: "lasso"
  },
  drawPolygonType: {
    click: "click",
    lasso: "freehand",
    hybrid: "hybrid"
  },
  notShowingFields: ["StatusUpdAt", "CreatedAt", "UpdatedAt", "ObjectId", "Id"]
}