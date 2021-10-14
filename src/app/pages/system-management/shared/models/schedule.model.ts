export class WorkScheduleModel {
    dayOfWeek: number;
    shift: string;
    startTime: string;
    endTime: string;
    active: number;
    id: string;
}

export class ShowingScheduleModel {
    shift: string;
    startTime: string;
    endTime: string;
    active: number;
    id: string;
}

export class DayOffScheduleModel {
    name: string;
    startDate: string;
    endDate: string;
    shifts: string[];
    id: string;
}

export class ActionDayOffModel {
    name: string;
    startDate: string;
    endDate: string;
    shifts: string[];
}

export class DayOffModalReturnModel {
    action: string;
    id: string;
    data: ActionDayOffModel;
}