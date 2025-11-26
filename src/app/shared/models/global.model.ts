export class ApiReturnModel {
    constructor() {
    }
    message: string;
    code: number;
    data: any;
    pagination: any;
}

export class HandleErrorModel {
    constructor() {
    }
    message: string;
    code: number;
}


export class ListPagingModel {
  constructor() {
  }
  pageIndex: number;
  pageSize: number;
  numOfElements: number;
  totalElements: number;
  totalPages: number;
  content: any[];
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export class ShapeModel {
  type: string;
  coordinates: any;
  iconUrl?: any;
}

export class Area {
  code: string;
  name: string;
  type?: string;
}

export class MapClickedModel {
  shape: ShapeModel;
  district?: Area;
  ward: Area;
  error?: string;
}

export class ChangeURLModel {
  constructor() {
  }
  key: string;
  value: string;
}

export class DateTimeModel {
  constructor() {
  }
  id: string;
  value: string;
}

export class NotificationMessageModel {
  Title: string;
  Message: string;
}

export class KeyValueModel {
  key: string;
  value: string;
}
