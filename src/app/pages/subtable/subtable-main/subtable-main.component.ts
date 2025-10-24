import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import {
  ChildTableModel,
  EnterpriseModelUser,
  LayerFieldsModel,
  ObjFieldModel,
  UserModel,
} from '../share/subtable.model';
import { SubtableService } from '../share/subtable.service';
import { ResendComponent } from './resend/resend.component';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'app-subtable-main',
  templateUrl: './subtable-main.component.html',
  styleUrls: ['./subtable-main.component.scss'],
})
export class SubtableMainComponent implements OnInit {
  objectData = [];
  page: number = 1;
  pageSize: number = 10;
  // totalDocs:number;
  // listDocs: any[] = [];
  _listDocs: any[] = [];
  dataTable = [];
  allDataTable = [];
  dataTableFilter = [];
  filterData = [];
  collectionSize = 0;
  newData: any[] = [];

  layerFields: any[] = [];
  searchKey: string = '';

  currentChild: any;
  currentI: any;

  itemClicked: number;
  layerCode: string;
  layerSubCode: string;
  layerCodeChild: string;
  layerSubCodeChild: string;
  layerName: string;
  businessCode: string;
  // parentCode:string=null;
  layer: any[] = [];
  industry: any[] = [];
  enterprise: any[] = [];
  currentUser: UserModel;
  _returnData: object = {};
  showingFields: string[] = [];
  childFields: LayerFieldsModel[] = [];
  codeOfIndustrialCluster: string = null;
  objClassParent: string = null;

  showOrHidenCheckEnt: boolean = false;
  showOrHidenHeader: boolean = false;
  showOrHidenNotify: boolean = false;
  showOrHidenSubTable: boolean = false;
  showOrHidenButton: boolean = false;
  showOrHidenCreatReport: boolean = false;

  linkTable: ChildTableModel[] = [];
  currentTab: string = '';
  notify: string;
  stateOfButton: boolean[];
  // codeOfEnt: string;
  // _data:any[]=[];
  currentObjFields: ObjFieldModel[] = [];
  showingData: any;
  showIndustry: boolean = false;
  selectboxTitleLayer: string = 'search-widget-selectbox_title';
  selectboxTitleEnterprise: string = 'search-widget-selectbox_enterprise';
  selectboxTitleIndustry: string;

  //
  censorshipStatusSub: string = 'CensorshipStatus';
  statusSub: string = 'Status';

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild('searchBusinessId') _selectboxEnt: SelectboxWSearchComponent;
  @ViewChild(ResendComponent) resendModal;
  constructor(
    // public activatedRoute: ActivatedRoute,
    public routerService: Router,
    public translate: TranslateService,
    // public baseService: BasicService,
    // public LayerListService: LayerListService,
    public toast: ToastrService,
    private authService: AuthService,
    private subtableService: SubtableService
  ) {}

  ngOnInit() {
    this.loadListLayer();
    this.showingFields = [
      'name',
      'code',
      'address',
      'legalRep',
      'phonenumber',
      'email',
    ];
  }
  checkToken() {
    this.notify = '';
    this.subtableService.checkToken().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentUser = result.data;
          if (this.currentUser?.enterprise && this.currentUser?.enterprise?.objClassCode && this.currentUser?.enterprise?.code) {
            // if (
            //   this.currentUser?.enterprise?.objClassCode &&
            //   this.currentUser?.enterprise?.code
            // ) {
              if (this.currentUser?.enterprise?.accept == '1') {
                this.showOrHidenHeader = false;
                this.showOrHidenCheckEnt = true;
                this.showOrHidenButton = false;
                this.showOrHidenNotify = false;
                this.showOrHidenSubTable = true;
                this.businessCode = this.currentUser.enterprise?.code;
                this.layerCode = this.currentUser.enterprise?.objClassCode;
                this.codeOfIndustrialCluster = this.currentUser.enterprise
                  ?.parentCode
                  ? this.currentUser.enterprise?.parentCode
                  : '';
                this.layerSubCode = this.currentUser.enterprise?.objClassSubCode
                  ? this.currentUser.enterprise?.objClassSubCode
                  : '';
                this.loadObjFieldsData();
                this.getdataObj();
                this.loadLinkTable();
              }
              if (this.currentUser?.enterprise?.accept == '2') {
                this.showOrHidenHeader = true;
                this.showOrHidenButton = false;
                this.showOrHidenCheckEnt = false;
                this.showOrHidenNotify = true;
                this.showOrHidenSubTable = false;
                this.notify = 'subtable-was-rejected';
              }
              if (
                this.currentUser?.enterprise?.accept == '0' ||
                !this.currentUser?.enterprise?.accept
              ) {
                this.notify = 'subtable-wating-accept';
                this.showOrHidenHeader = false;
                this.showOrHidenButton = false;
                this.showOrHidenCheckEnt = false;
                this.showOrHidenNotify = true;
                this.showOrHidenSubTable = false;
              }
            //}
          } else if(this.currentUser?.role.code == "ENTERPRISE") {
            this.notify = 'subtable-register';
            this.showOrHidenHeader = true;
            this.showOrHidenCheckEnt = false;
            this.showOrHidenNotify = true;
            this.showOrHidenButton = false;
            this.showOrHidenSubTable = false;
          }
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  onSelectLayer($event) {
    this.industry = [];
    this.layerCode = null;
    this.layerSubCode = null;
    this.layerName = null;
    this.showIndustry = false;
    this.showOrHidenCheckEnt = false;
    this.showOrHidenButton = false;
    this.showingData = null;
    let layerCode = $event.data.code;
    let layerSubCode = $event.data.subCode ? $event.data.subCode : '';
    this.layerName = $event.data.name;
    // if(this.layerCode == 'IndustrialPark'){
    //   this.selectboxTitleIndustry ="search-widget-selectbox_title-industrial-park"
    //   this.showIndustry=true;
    //   this.getListIndustrialPark()
    // }
    if (layerCode == 'IndustrialCluster') {
      this.layerCode = 'IndustrialClusterEnt';
      this.layerSubCode = '';
      this.selectboxTitleIndustry =
        'search-widget-selectbox_title-industrial-cluster';
      this.showIndustry = true;
      this.getListIndustrialCluster();
    } else {
      this.layerCode = layerCode;
      this.layerSubCode = layerSubCode;
    }
    this.loadObjFieldsData();
  }
  onSelectIndustry($event) {
    if (this._selectboxEnt != undefined) {
      this._selectboxEnt.refresh();
    }
    // this._selectboxEnt.refresh();
    // this._selectboxEnt.refresh();
    this.codeOfIndustrialCluster = $event.data.code;
    this.getListEnt(this.codeOfIndustrialCluster);
  }
  onSelectEnterprise($event) {
    this.businessCode = $event.data.entCode;
  }
  getListIndustrialCluster() {
    this.subtableService.getListIndustrialCluster().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.industry = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  getListEnt(code) {
    this.subtableService.getListEnt(code).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.enterprise = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  getListIndustrialPark() {
    this.subtableService.getListIndustrialPark().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.industry = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  loadListLayer() {
    this.subtableService.getList('').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layer = result.data;
          this.checkToken();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  loadObjFieldsData() {
    this.subtableService
      .getListObjFieldsByCode(this.layerCode, this.layerSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.currentObjFields = result.data;
            this.currentObjFields = this.currentObjFields.filter((item) => {
              for (let i = 0; i < this.showingFields.length; i++) {
                if (
                  this.showingFields[i].toLowerCase() == item.code.toLowerCase()
                ) {
                  return item;
                }
              }
            });
            // this.setValue();
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }
  loadLinkTable() {
    this.linkTable = [];
    let currentLayer = this.layer.filter((item) => {
      let subCode = item.subCode ? item.subCode : '';

      if (item.code == this.layerCode && subCode == this.layerSubCode) {
        return item;
      }
    });
    if (Basic.checkValidJSONString(currentLayer[0]?.extra)) {
      let extraData = JSON.parse(currentLayer[0]?.extra);
      if (extraData.childs) {
        for (let item of extraData.childs) {
          this.linkTable.push(this.processAndRenderColorAndIcon(item));
        }
      }
    }
    if (this.layerCode == 'IndustrialClusterEnt') {
      let data = {
        code: 'IndustrialClusterEntLog',
        subCode: '',
        name: 'Quản lý biến động doanh nghiệp',
      };
      this.linkTable.push(data);
    }
  }
  processAndRenderColorAndIcon(child: ChildTableModel) {
    let icon = 'mdi mdi-file-table-box';
    let color = 'success';

    if (child.name.toLowerCase().includes('sự cố')) {
      icon = 'mdi mdi-alert-outline';
      color = 'warning';
    }

    if (child.name.toLowerCase().includes('sản lượng')) {
      icon = 'mdi mdi-weight-kilogram';
      color = 'primary';
    }

    if (
      child.name.toLowerCase().includes('thiết bị') &&
      child.name.toLowerCase().includes('sự cố')
    ) {
      icon = 'mdi mdi-fire-extinguisher';
      color = 'danger';
    }

    if (child.name.toLowerCase().includes('chi tiết')) {
      icon = 'mdi mdi-order-alphabetical-ascending'; //mdi-information-outline
      color = 'success';
    }

    if (child.name.toLowerCase().includes('doanh thu')) {
      icon = 'mdi mdi-currency-usd';
      color = 'warning';
    }

    if (child.name.toLowerCase().includes('doanh nghiệp thuộc cụm')) {
      icon = 'mdi mdi-office-building';
      color = 'danger';
    }

    if (child.name.toLowerCase().includes('biến động')) {
      icon = 'mdi mdi-chart-areaspline';
      color = 'success';
    }

    if (child.name.toLowerCase().includes('biến động doanh nghiệp')) {
      icon = 'mdi mdi-chart-box';
      color = 'warning';
    }

    if (child.name.toLowerCase().includes('quản lý theo năm')) {
      icon = 'mdi mdi-av-timer';
      color = 'warning';
    }

    if (child.name.toLowerCase().includes('kho chứa')) {
      icon = 'mdi mdi-diving-scuba-tank-multiple';
      color = 'info';
    }

    child['iconCode'] = icon;
    child['btnColor'] = color;

    return child;
  }
  getdataObj() {
    let layer = this.layerCode;
    if (this.layerSubCode) {
      layer = layer + '/' + this.layerSubCode;
    }
    let code = this.checkCode();
    this.subtableService.getInfoLayerById(layer, code).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.setValue();
          if (this.currentUser?.enterprise?.accept != '1') {
            this.showOrHidenButton = true;
          }
          this.showOrHidenCheckEnt = true;
        } else {
          if (!this.authService.checkInvalidResponse(result)) {
            this.toast.error(result.message);
            this.showOrHidenCheckEnt = false;
          }
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  checkCode() {
    let code = '';
    if (this.codeOfIndustrialCluster) {
      code = this.codeOfIndustrialCluster + '/' + this.businessCode;
    } else {
      code = this.businessCode;
    }
    return code;
  }
  setValue() {
    for (let item of this.currentObjFields) {
      for (const [key, value] of Object.entries(this.showingData)) {
        if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
      }
    }
  }
  isNotShowData(key: string) {
    let showingData = [
      'Id',
      'ObjectId',
      'EconomicSectors',
      'CreatedAt',
      'UpdatedAt',
      'StatusUpdAt',
      'Shape',
    ];
    if (showingData.includes(key)) return true;
    else return false;
  }
  checkType(data) {
    return typeof data;
  }
  formatDateTime(datetime: string) {
    let data = Basic.formatDateTime(datetime);
    let date = data.split(' ');
    if (date.length == 1) return date[0];
    else return date[1];
  }
  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber > nw.value.seqNumber) {
      return 1;
    } else {
      return -1;
    }
  };
  checkFirstInputKey(key: string) {
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }
  validate(
    type: string,
    value,
    maxSize: number,
    minSize: number,
    maxValue: string,
    minValue: string
  ) {
    return AutoFormRegex.AutoValidate(
      type,
      value,
      maxSize,
      minSize,
      maxValue,
      minValue
    );
  }
  // filterNotInputFields() {
  //   this._returnData = AutoFormProcess.FormatToShowing(this.showingData, true , this.childFields, this.notShowingFields);
  // }
  // getLayerChildFields(layerCode, layerSubCode) {
  //   this.subtableService.getListObjFieldsByCode(layerCode, layerSubCode).subscribe(rs => {
  //     let result = rs as ApiReturnModel;
  //     if (result.code == 0) {
  //       this.childFields = result.data as LayerFieldsModel[];
  //     } else {
  //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //     }
  //   }, error => {
  //     this.toast.error(error.message);
  //   })
  // }
  updateUser() {
    let data: EnterpriseModelUser = {
      userId: this.currentUser.id,
      objClassCode: this.layerCode,
      objClassSubCode: this.layerSubCode,
      objClassName: this.layerName,
      code: this.businessCode,
      parentCode: this.codeOfIndustrialCluster,
    };
    if (this.currentUser?.enterprise?.accept == '2') {
      this.updateEnterprise(this.currentUser?.enterprise?.id, data);
    } else {
      this.createEnterprise(data);
    }
  }
  createEnterprise(data) {
    this.subtableService.registerEnt(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.checkToken();
          // this.showingData = result.data;
          // this.setValue();
          // this.showOrHidenCheckEnt = true;
          this.toast.success(
            this.translate.instant('subtable_success_register')
          );
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  updateEnterprise(id, data) {
    this.subtableService.updateEnt(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.checkToken();
          // this.showingData = result.data;
          // this.setValue();
          // this.showOrHidenCheckEnt = true;
          this.toast.success(
            this.translate.instant('subtable_success_register')
          );
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  isDisabled() {
    if (this.layerCode == 'IndustrialCluster') {
      if (!this.codeOfIndustrialCluster || !this.businessCode) {
        return true;
      }
    } else {
      if (!this.layerCode || !this.businessCode) {
        return true;
      }
    }
    return false;
  }
  openLinkTableModal(child, i) {
    this.currentChild = child;
    this.currentI = i;
    this.showOrHidenCreatReport = true;
    this.layerCodeChild = child?.code;
    this.layerSubCodeChild = child?.subCode ? child?.subCode : '';
    this.getLayerFields(this.layerCodeChild, this.layerSubCodeChild);

    this.itemClicked = -1;
    if (this.itemClicked === i) {
      this.itemClicked = -1;
    } else {
      this.itemClicked = i;
    }
  }
  createReport() {
    this.routerService.navigate(['/business-report/create'], {
      queryParams: {
        code: this.layerCodeChild,
        subCode: this.layerSubCodeChild,
        businessCode: this.businessCode,
        parentCode: this.codeOfIndustrialCluster,
      },
    });
  }
  //table
  getLayerFields(layerCode, layerSubCode) {
    this.subtableService
      .getListObjFieldsByCode(layerCode, layerSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.layerFields = result.data as LayerFieldsModel[];
            this.customFields();
            this.loadData(
              this.layerCodeChild,
              this.layerSubCodeChild,
              this.businessCode,
              this.searchKey,
              this.codeOfIndustrialCluster
            );
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  loadData(
    code: string,
    subCode: string,
    businessCode: string,
    searchKey: string,
    parentCode: string
  ) {
    // this.isShowLoading = true;
    this.subtableService
      .getDataTableChild(code, subCode, businessCode, searchKey, parentCode)
      .subscribe(
        (rs) => {
          // this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          this.allDataTable = [];
          if (result.code == 0) {
            this.page = 1;
            this.allDataTable = result.data;
            this._listDocs = result.data;
            // this.getLayerFields(data.objClassCode, subCode);
            // this.getData();
            this.changePage();
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          // this.isShowLoading = false;
          this.toast.error(error.message);
        }
      );
  }
  customFields() {
    // const valueToRemove = ['shape', 'objectId', 'id', 'code', 'businesscode'];
    // this.objectData = this.layerFields.filter(
    //   (item) => !valueToRemove.includes(item.code.toLowerCase())
    // );
    this.objectData = this.layerFields.filter(
      (item) => item?.[ObjectFieldShowType.List]
    );
  }
  // getData() {
  //   this.objectData = [];
  //   this.dataTable = [];
  //   this.dataTableFilter = []
  //   this.newData = []

  //   if (this.allDataTable.length > 0) {
  //     const valueToRemove = ["shape", "objectId", "id", "code", "businesscode"];
  //     const dateFormat = ["statusUpdAt", "updatedAt", "createdAt", "certExpDate", "certIssuedDate", "certExpDate", "certIssuedDate", "time", "endingDate", "startingDate", "startingDate"]
  //     this.layerFields = this.layerFields.filter(item => !valueToRemove.includes(item.code.toLowerCase()));
  //     this.objectData = this.layerFields;

  //     for (let i = 0; i < this.allDataTable.length; i++) {
  //       let objectData = Object.keys(this.allDataTable[i]);
  //       let _dataDetail = {}
  //       for (let key of objectData) {
  //         let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
  //         const obj = this.allDataTable[i][key];
  //         let a = dateFormat.filter(item => item.toLowerCase() == key.toLowerCase())
  //         if (a.length > 0) {
  //           this.allDataTable[i][key] = this.FormatDateToDDMMYYY(this.allDataTable[i][key])
  //         }
  //         // status UI
  //         if(obj instanceof Object && (key.toLowerCase() == 'status' || key.toLowerCase() == 'censorshipstatus' )){
  //           this.allDataTable[i][key].styleUI = JSON.parse(obj.styleUI);
  //         }
  //         //
  //         if (b.length == 0) {
  //           _dataDetail[key] = this.allDataTable[i][key];
  //         }
  //         if (b.length > 0) {
  //           _dataDetail[b[0].code] = this.allDataTable[i][key];
  //         }
  //       }
  //       this.newData.push(_dataDetail);
  //     }
  //     this.dataTableFilter = this.newData;
  //   }

  //   this.changePage();
  // }
  changePage() {
    this.collectionSize = this.allDataTable.length;
    this.dataTable = this.allDataTable
      .map((user, i) => ({ id: i + 1, ...user }))
      .slice(
        (this.page - 1) * this.pageSize,
        (this.page - 1) * this.pageSize + this.pageSize
      );
  }

  FormatDateToDDMMYYY(date) {
    let newDate = '';
    let spliTime = date.split(' ');

    let arr = spliTime[0].split('-');
    newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
    return newDate;
  }
  search($event) {
    this.page = 1;
    this.searchKey = decodeURIComponent(
      $event.search_string.trim().toLowerCase()
    );
    // if (a == '') {
    //   this.dataTableFilter = this.newData;
    // }
    // else {
    //   this.filterData = this.newData.filter(x => {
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
    //   this.dataTableFilter = this.filterData;
    // }
    this.loadData(
      this.layerCodeChild,
      this.layerSubCodeChild,
      this.businessCode,
      this.searchKey,
      this.codeOfIndustrialCluster
    );
    // this.changePage();

    // this.searchKey = $event;

    // this.loadData(this.layerCodeChild, this.layerSubCodeChild, this.businessCode, this.searchKey);
  }

  // changePage($event) {
  //   this.page = $event as number;
  //   // this.changeIndex();
  //   this.loadData(this.layerCodeChild, this.layerSubCodeChild, this.businessCode, this.searchKey);
  // }
  // end table

  //
  checkArray(row, item) {
    let obj = row[Basic.lowercaseFirstLetter(item.code)];
    if (Array.isArray(obj)) {
      return true;
    }
    return false;
  }

  returnData(row, item) {
    let obj = row[Basic.lowercaseFirstLetter(item.code)]
      ? row[Basic.lowercaseFirstLetter(item.code)]
      : '';
    if (Array.isArray(obj)) {
      if (obj.length > 0) {
        let returnVal = '';
        for (let data of obj) {
          if (returnVal == '') returnVal = returnVal.concat(data.name);
          else returnVal = returnVal.concat('<br>' + data.name);
        }
        return returnVal;
      }
    }
    if (obj instanceof Object) {
      return obj.name;
    }
    // if(this.dateFormat.some(a=>a.toLowerCase() == item.code.toLowerCase()) && obj){
    //   return this.formatDate(obj);
    // }
    if (obj && item.dataType && item.dataType.toLowerCase().includes('date')) {
      return Basic.formatDateTime(obj);
    }
    return obj;
  }
  returnStatus(row: any, code: string) {
    row['statusUI'] = JSON.parse(row[Basic.lowercaseFirstLetter(code)].styleUI);
    return row['statusUI'];
  }

  formatDate(date: string) {
    return Basic.formatDateTime(date);
  }
  checkIsReject(row: any) {
    let keys = Object.keys(row);
    let censorshipstatus = keys.find(
      (x) => x.toLowerCase() == 'censorshipstatus'
    );
    if (censorshipstatus) {
      return row[censorshipstatus].code == '2';
    }
    return false;
  }

  resend(row: any) {
    this.resendModal.open(row, this.layerFields);
  }

  onActionSuccess($event: any) {
    this.resendModal.close();
    this.openLinkTableModal(this.currentChild, this.currentI);
  }
}
