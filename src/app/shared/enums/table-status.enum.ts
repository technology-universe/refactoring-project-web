export enum TableStatus {
  NotCreated = '0',
  Created = '1',
  AddingColumn = '2',
  DeletingColumn = '3',
}

export const TABLE_STATUS = [
  {
    code: TableStatus.NotCreated,
    name: 'Chưa tạo bảng',
  },
  {
    code: TableStatus.Created,
    name: 'Đã tạo bảng',
  },
  {
    code: TableStatus.AddingColumn,
    name: 'Chờ cập nhật',
  },
];
