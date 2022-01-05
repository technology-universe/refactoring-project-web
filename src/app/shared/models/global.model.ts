export class ApiReturnModel {
    constructor() {
    }
    message: string;
    code: number;
    data: any;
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
    constructor() {
    }
    type: string;
    coordinates: any;
}

export class MapClickedModel {
    constructor() {
    }
    shape: ShapeModel;
    district: {
        code: string;
        name: string;
        type: string;
    };
    ward: {
        code: string;
        name: string;
    };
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