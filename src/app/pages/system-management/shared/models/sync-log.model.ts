export class SyncLogModel {
    id: string
    objClass: string
    action: string;
    result: string;
    createdAt: string;
    message: string
}

export class SyncLogPagingModel {
    content: SyncLogModel[]
    hasNextPage: boolean
    hasPreviousPage: boolean
    numOfElements: number
    pageIndex: number
    pageSize: number
    totalElements: number
    totalPages: number
}