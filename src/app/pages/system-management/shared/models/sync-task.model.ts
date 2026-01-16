import { ObjTypeModel } from '@app/shared/models/main.model';
import { SyncJobModel } from "./sync-job.model";

export class SyncTaskModel {
    id: string
    name: string
    description: string;
    syncJobId: string;
    execDate: string;
    execTime: string
    repeatType: string
    daysOfWeek: string
    daysOfMonth: string
    startedAt: string
    doneAt: string
    nextExecAt: string
    syncStatusId: string
    statusUpdAt: string
    createdAt: string
    syncJob: SyncJobModel
    syncStatus: SyncStatusModel
    periodicMinute: string
    backupFolder?: ObjTypeModel
}

export class SyncDataModel {
    period: string;
    time: string;
    weekly_day: string;
    monthly_day: string;
    periodicMinute: string;
}

export class SyncStatusModel {
    id: string
    code: string
    name: string
}