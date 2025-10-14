export const Constant = {
    NOTIFICATION_LOG_OFMINE: 'NotificationLog/ofMine?sortBy=createdAt&sortOrder=desc&read=0',
    NOTIFICATION_LOG_OFMINE_LIST_PAGING: 'NotificationLog/ofMine/listPaging?sortBy=createdAt&sortOrder=desc&read={isRead}&pageIndex={page}&pageSize=5',
    NOTIFICATION_LOG_OFMINE_LIST_PAGING_W_DATE: 'NotificationLog/ofMine/listPaging?sortBy=createdAt&sortOrder=desc&pageIndex={page}&pageSize=5&fromDateTime={fromDate}&toDateTime={toDate}',
    NOTIFICATION_LOG_READ: 'NotificationLog/read/{id}',
    NOTIFICATION_LOG_READ_ALL: 'NotificationLog/readAll'
}
