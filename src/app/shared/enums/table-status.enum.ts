export enum TableStatus {
  NotCreated = '0',
  CreatedAndUpdated = '1',
  AddingColumn = '2',
  DeletingColumn = '3',
}

export const TABLE_STATUS = [
  {
    code: '',
    name: 'Tất cả',
  },
  {
    code: TableStatus.CreatedAndUpdated,
    name: 'Đã tạo bảng',
  },
  {
    code: `${TableStatus.AddingColumn},${TableStatus.DeletingColumn}`,
    name: 'Chờ cập nhật',
  },
];
