import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { StatisticService } from '@app/pages/inspection-v2/shared/services/statistic.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { Workbook } from 'exceljs';
import * as FileSaver from 'file-saver';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'stats-tabs-record-inspection',
  templateUrl: './tabs-record-inspection.component.html',
  styleUrls: ['./tabs-record-inspection.component.scss'],
})
export class TabsRecordInspectionComponent implements OnInit {
  //#region Input, Output
  @Input()
  get data(): number {
    return this._data;
  }
  set data(data: number) {
    if (data != null) {
      this._data = data;
    }
    if (data == null) {
      this._data = null;
    }

    this.pageIndex = 1;
    this.collectionSize = 0;
    this.show = false;
  }
  //#endregion

  //#region variable
  private _data: number;
  pageIndex: number = 1;
  pageSize: number = 10;
  sortOrder: string = 'desc';
  sortBy: string = 'Code';
  collectionSize = 0;
  searchKey: string = '';

  dataTable = [];
  show: boolean = false;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  //#endregion

  //#region Constructor
  constructor(
    private reported: StatisticService,
    public toast: ToastrService,
    public translate: TranslateService,
    public authService: AuthService
  ) {}
  //#endregion

  //#region Lifecycle Hook

  public ngOnInit() {}

  public ngOnChanges(changes: SimpleChanges): void {
    this.getDataRecord();
  }
  //#endregion

  //#region Mehtod
  getDataRecord() {
    this.reported
      .getInspectionReportDetail(
        this._data == 0 ? '' : this._data.toString(),
        this.searchKey,
        this.sortBy,
        this.sortOrder,
        this.pageIndex,
        this.pageSize
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.dataTable = result.data.content;
            this.show = true;
            this.collectionSize = result.data.totalElements;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          if (error.statusText && error.statusText == 'Unknown Error') {
            this.toast.error(this.translate.instant('globle_system_error'));
          } else this.toast.error(error.message);
        }
      );
  }

  saveExcel() {
    let dataExcel = [];
    this.reported
      .getInspectionReportDetail(
        this._data == 0 ? '' : this._data.toString(),
        this.searchKey,
        this.sortBy,
        this.sortOrder,
        1,
        this.collectionSize
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            dataExcel = result.data.content;
            this.exportExcel(dataExcel);
            this.toast.success(this.translate.instant('success-export-excel'));
          }
        },
        (error) => {
          if (error.statusText && error.statusText == 'Unknown Error') {
            this.toast.success(this.translate.instant('global_not-found'));
          } else this.toast.error(error.message);
        }
      );
  }

  exportExcel(data) {
    const headerArray = [
      'Năm',
      'Loại thanh tra',
      'Tên cuộc thanh tra	',
      'Nội dung cuộc thanh tra	',
      'Lĩnh vực',
      'Cơ quan thực hiện',
      'Cơ quan điều phối',
    ];
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Chi tiết báo cáo cuộc thanh tra');
    const headerRow = worksheet.addRow(headerArray);

    // Định dạng header: In đậm và căn giữa
    headerRow.eachCell((cell, colNumber) => {
      cell.font = { bold: true }; // In đậm
      cell.alignment = { horizontal: 'center' }; // Căn giữa
      cell.border = {
        // Thêm border cho header
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
    if (data.length > 0) {
      // Thêm dữ liệu
      data.forEach((item) => {
        const row = worksheet.addRow([
          item?.year,
          this.tranformInspectionType(item?.inspectionType),
          item?.inspectionName,
          item?.inspectionContent,
          item?.field || '', // Giá trị mặc định rỗng nếu không có field
          item?.implementAgency,
          item?.coordinateAgency,
        ]);

        // Thêm border cho tất cả các ô dữ liệu
        row.eachCell((cell, colNumber) => {
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' },
          };
        });
      });
    }

    // Định dạng file, tạo tên file
    workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], { type: 'application/octet-stream' });
      FileSaver.saveAs(blob, 'BaoCaoChiTietCuocThanhTra.xlsx');
    });
  }

  onModelChangeForm(event) {
    this.searchKey = event.search_string;
    this.changePage(1);
  }

  changePage($event) {
    this.pageIndex = $event as number;
    this.getDataRecord();
  }

  tranformInspectionType(data: any) {
    if (data !== null && data !== undefined) {
      return data == 'ADMINISTRATIVE'
        ? 'Thanh tra hành chính'
        : 'Thanh tra chuyên ngành';
    }
  }
  //#endregion
}
