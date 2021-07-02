export class ApiReturnModel {
    constructor() {
    }
    message: string;
    code: number;
    data: any;
}

export class ShapeModel {
    constructor() {
    }
    type: string;
    coordinates: any;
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
