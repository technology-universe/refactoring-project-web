import { Component, Input, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../../shared/services/report.service';
import { Basic } from '@app/core/lib/basic';
import { Router } from '@angular/router';
import { SystemRoutingEnum } from '@app/shared/enums/routing.enum';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'app-tabs-record-license',
  templateUrl: './tabs-record-license.component.html',
  styleUrls: ['./tabs-record-license.component.scss'],
})
export class TabsRecordLicenseComponent implements OnInit {
  //#region Input, Output

  @Input()
  get dataRecord(): any {
    return this._dataRecord;
  }
  set dataRecord(dataRecord: any) {
    if (dataRecord != null) {
      this.show = true;
      this.cri = dataRecord.cri;
      this.type = dataRecord.type;
      this.static = dataRecord.static;
      this.title = dataRecord.title;
      this.item = dataRecord.fullData?.length
        ? dataRecord.fullData[0]
        : undefined;
      this.genderDataHeader(this.cri, dataRecord.count);
      if (dataRecord.type == 'GP') {
        this.getLayerFields('PBCertificate', '');
      }
      if (dataRecord.type == 'HS') {
        this.getLayerFields('PBDocument', '');
      }
    }
    if (dataRecord == null) {
      this.show = false;
      this.dataTable = [];
      this.dataTableFilter = [];
      this.objectData = [];
      this.newData = [];
      this.titleStatictis = [];
      this.page = 1;
      this.collectionSize = 0;
    }
  }

  @Input()
  set itemSelected(itemSelected: any) {
    this.item = itemSelected;
  }

  //#endregion

  //#region Constant

  private readonly EXPDAY_OBJ_CLASS = 'PBExpDay';

  //#endregion

  //#region Variable

  private _dataRecord = null;
  readonly ALL_ITEM = {
    code: '',
    value: '',
    name: 'Tất cả',
  };

  page: number = 1;
  pageSize: number = 10;
  collectionSize = 0;
  item: any;
  itemClicked: number = -1;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  dataTable = [];
  allDataTable = [];
  dataTableFilter = [];
  objectData = [];
  newData = [];
  titleStatictis = [];
  cri = [];
  type: string;
  static: any;
  layerFields: LayerFieldsModel[] = [];
  show: boolean = true;
  title: string;
  searchKey: string;
  typeOfCertExpDate: any;
  listCertExpDate = [];

  //#endregion

  //#region Constructor

  constructor(
    private _reportService: ReportService,
    private _toastrService: ToastrService,
    private _authService: AuthService,
    private _layerListService: LayerListService,
    private _routerService: Router
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.getExpDayList(this.EXPDAY_OBJ_CLASS);
  }

  //#endregion

  //#region Event

  handleModelChangeForm($event) {
    // let a = event;
    // let sear = a.trim().toLowerCase();
    // if (a == '') {
    //   this.dataTableFilter = this.newData;
    // }
    // else {
    //   this.dataTableFilter = this.newData.filter(x => {
    //     let row = x;
    //     for (let key of this.objectData) {
    //       let cell = row[key];
    //       if (cell != null) {
    //         let cell = row[key].toString().toLowerCase()
    //         if (cell.includes(sear)) {
    //           return row
    //         }
    //       }
    //     }
    //   });
    // }
    this.searchKey = $event.search_string;
    this.handleChangePage(1);
  }

  handleChangePage($event) {
    // this.collectionSize = this.dataTableFilter.length;
    // this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
    //   .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
    this.page = $event as number;
    // this.getdataPBCert(this.item);
    if (this.type == 'GP') {
      this.getdataPBCert(this.item);
    }
    if (this.type == 'HS') {
      this.getdataPBDoc(this.item);
    }
  }

  handleSelectTitleStatictis(event) {
    this.item = event.data;
    this.page = 1;
    this.collectionSize = 0;
    this.checkCertExpDateForQLCN();
    if (this.type == 'GP') {
      this.getdataPBCert(this.item);
    }
    if (this.type == 'HS') {
      this.getdataPBDoc(this.item);
    }
  }

  handleSelectTypeOfCertExpDate(event) {
    this.typeOfCertExpDate = event.data;
    this.static.typeOfCertExpDate = event.data.code;
    this.getdataPBCert(this.item);
  }

  async saveExcel() {
    let typeExport = this.checkTypeExport(this.item);
    this._reportService
      .exportExcelPBRecord(typeExport.url, typeExport.type)
      .subscribe((res) => {
        var file = new File([res], 'excel.xlsx', { type: res.type });
        const url = window.URL.createObjectURL(file);

        var link = document.createElement('a');
        link.href = url;
        link.download = this.title;

        link.dispatchEvent(
          new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: window,
          })
        );

        setTimeout(() => {
          window.URL.revokeObjectURL(url);
          link.remove();
        }, 100);
      });
  }

  handleGoToDetailPage(data: any) {
    const suffixUrl =
      this.type === 'GP'
        ? `${SystemRoutingEnum.STATISTIC}/certificate/detail/${data.id}`
        : `${SystemRoutingEnum.BUSINESS_PROCESS}/m-document-management/${data.id}/general-information`;
    const url = this._routerService.serializeUrl(
      this._routerService.createUrlTree([`${suffixUrl}`], {
        queryParams: {},
      })
    );

    window.open(url, '_blank');
  }

  //#region Data

  getExpDayList(objClassCode) {
    this._reportService.getObjTypeByObjClass(objClassCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.listCertExpDate = result.data.map((element) => {
            const code = element.code.replace('DAY', '');
            const newCode = Number(code);
            element.code = newCode;
            return element;
          });
          this.typeOfCertExpDate = this.listCertExpDate?.length
            ? this.listCertExpDate[0]
            : undefined;
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  async getdataPBCert(item) {
    let url = this._reportService.checkDataCallApiRecordPBCert(
      this.static,
      item.code
    );
    this._reportService
      .createStatisticPBCertRecordListPaging(
        this.page,
        this.pageSize,
        'code',
        'asc',
        this.searchKey,
        url
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.allDataTable = result.data.content;
            this.dataTable = this.allDataTable;
            this.collectionSize = result.data.totalElements;
            this.getData();

            return;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  async getdataPBDoc(item) {
    let url = this._reportService.checkDataCallApiRecordPBDoc(
      this.static,
      item.code
    );
    this._reportService
      .createStatisticPBDocRecordListPaging(
        this.page,
        this.pageSize,
        'code',
        'asc',
        this.searchKey,
        url
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.allDataTable = result.data.content;
            this.dataTable = this.allDataTable;
            this.collectionSize = result.data.totalElements;
            this.getData();

            return;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  getLayerFields(layerCode, layerSubCode) {
    this._layerListService.getLayerFields(layerCode, layerSubCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data.filter(
            (item) => item?.[ObjectFieldShowType.List]
          ) as LayerFieldsModel[];
          this.selectItem(this.item || this.titleStatictis[0], 0);
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  getData() {
    this.newData = [];
    this.dataTableFilter = [];
    this.objectData = [];
    if (this.allDataTable.length > 0) {
      const valueToRemove = ['shape', 'objectId', 'status', 'id'];
      const dateFormat = [
        'statusUpdAt',
        'updatedAt',
        'createdAt',
        'certExpDate',
        'certIssuedDate',
        'certExpDate',
        'certIssuedDate',
        'ReceivedDate',
        'ReturnedDate',
      ];
      for (let a = 0; a < valueToRemove.length; a++) {
        this.layerFields = this.layerFields.filter(
          (item) => item.code.toLowerCase() !== valueToRemove[a].toLowerCase()
        );
      }
      this.layerFields.forEach((item) => {
        const newItem = { ...item };
        newItem.code = Basic.lowercaseFirstLetter(newItem.code);
        this.objectData.push(newItem);
      });
      for (let i = 0; i < this.allDataTable.length; i++) {
        let objectData = Object.keys(this.allDataTable[i]);
        let _dataDetail = {};
        for (let key of objectData) {
          let b = this.layerFields.filter(
            (item) => item.code.toLowerCase() == key.toLowerCase()
          );
          const obj = this.allDataTable[i][key];
          let a = dateFormat.filter(
            (item) => item.toLowerCase() == key.toLowerCase()
          );
          if (a.length > 0) {
            this.allDataTable[i][key] = this.FormatDateToDDMMYYY(
              this.allDataTable[i][key]
            );
          }
          if (obj instanceof Object) {
            this.allDataTable[i][key] = obj.name;
          }
          if (b.length == 0) {
            _dataDetail[key] = this.allDataTable[i][key];
          }
          if (b.length > 0) {
            _dataDetail[b[0].name] = this.allDataTable[i][key];
          }
        }
        this.newData.push(_dataDetail);
      }
      this.dataTableFilter = this.newData;
    }

    // this.changePage();
  }

  //#endregion

  //#region Method

  genderDataHeader(cri, data) {
    for (let i = 0; i < data.length; i++) {
      let item = cri.filter((item) => item.code === data[i].code);
      if (item.length > 0) {
        data[i].name = item[0].name;
      }
    }
    this.titleStatictis = data;
  }

  selectItem(item, id) {
    this.page = 1;
    this.itemClicked = -1;
    this.item = item;
    if (this.type == 'GP') {
      this.getdataPBCert(item);
      if (this.itemClicked === id) {
        this.itemClicked = -1;
      } else {
        this.itemClicked = id;
      }
    }
    if (this.type == 'HS') {
      this.getdataPBDoc(item);
      if (this.itemClicked === id) {
        this.itemClicked = -1;
      } else {
        this.itemClicked = id;
      }
    }
  }

  FormatDateToDDMMYYY(date) {
    let newDate = '';
    let spliTime = date.split(' ');

    let arr = spliTime[0].split('-');
    newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
    return newDate;
  }

  checkTypeExport(item) {
    let typeCode = item.code ? item.code : '';
    if (this.type == 'HS') {
      let url = this._reportService.checkDataCallApiRecordPBDoc(
        this.static,
        typeCode
      );
      let data = { type: 'PBDocument', url: url };
      return data;
    }
    if (this.type == 'GP') {
      let url = this._reportService.checkDataCallApiRecordPBCert(
        this.static,
        typeCode
      );
      let data = { type: 'PBCertificate', url: url };
      return data;
    }
  }

  checkCertExpDateForQLCN() {
    const isValid =
      this.static?.criteriaCode === 'Status' &&
      this.static?.departmentCode === 'QLCN' &&
      this.item?.code === '2';

    if (isValid) {
      this.static.typeOfCertExpDate = this.typeOfCertExpDate.code;
    } else {
      this.static.typeOfCertExpDate = undefined;
    }

    return isValid;
  }

  fillColorToCertExpDate(row) {
    if (!this.checkCertExpDateForQLCN()) return;

    if (!this.typeOfCertExpDate?.code) return;

    const certExpDate = row['certExpDate'];
    if (!certExpDate) return;

    const array = certExpDate.split('-');
    if (array.length < 3) return;

    const day = Number(array[0]);
    const month = Number(array[1]);
    const year = Number(array[2]);

    const date = new Date(year, month - 1, day);
    const today = new Date();
    const expDays = (date.valueOf() - today.valueOf()) / 1000 / 3600 / 24;

    let classExpRow;

    if (expDays > 0 && expDays <= 30) {
      classExpRow = 'exp-row red-row';
    }

    if (expDays > 30 && expDays <= 60) {
      classExpRow = 'exp-row orange-row';
    }

    if (expDays > 60 && expDays <= 90) {
      classExpRow = 'exp-row yellow-row';
    }

    return classExpRow;
  }

  //#endregion
}
