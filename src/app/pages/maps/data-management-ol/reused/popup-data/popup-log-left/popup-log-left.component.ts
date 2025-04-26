import {
  Component,
  OnInit,
  Output,
  Input,
  EventEmitter,
  ViewChild,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import {
  ChildTableModel,
  LayerListModel,
  PopupDataModel,
} from '@shared/models/layerlist.model';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AuthService } from '@core/services/auth/auth.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { AutoFormProcess } from '@core/lib/auto-form-process';
// import { PopupSize } from '../../configs/popup-size.config';
import { PopupSize } from '../../../shared/configs/popup-size.config';
import { DrawType } from '@app/core/map/enums/drawType';
import { ObjTypeModel } from '@app/shared/models/main.model';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { DecimalPipe, DatePipe } from '@angular/common';
import { isBNH } from '@app/core/lib/check-province-code';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { LogService } from '@app/core/services/basic/log.service';
import { ActionType } from '@app/shared/enums/action-type.enum';
import { OrderType } from '@app/shared/enums/order-type.enum';
import { FormControl, FormGroup } from '@angular/forms';
import { saveAs } from 'file-saver';
import { PopupService } from '../../../shared/services/popup.service';
import { Subscription } from 'rxjs';
import { Calendar } from 'primeng/calendar';

@Component({
  selector: 'popup-log-left',
  templateUrl: './popup-log-left.component.html',
  styleUrls: ['./popup-log-left.component.scss'],
  animations: [
    trigger('popupAnimations', [
      transition(':enter', [
        style({ transform: 'translateY(-100%)' }),
        animate('200ms ease-in', style({ transform: 'translateY(0%)' })),
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateY(-100%)' })),
      ]),
    ]),
  ],
})
export class PopupLogLeftComponent implements OnInit, OnChanges {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild('calendarRef') calendarRef!: Calendar;

  @Input() position: string;
  @Input() title: string;
  @Input() listFieldType: ObjTypeModel[] = [];
  @Input() currentLayer: LayerListModel;

  @Output() onClose = new EventEmitter<object>();
  @Output() onDeleteFeature = new EventEmitter<object>();
  @Output() onUpdateFeature = new EventEmitter<object>();
  @Output() onMoveToCoordinates = new EventEmitter<object>();

  // @Input() pagination: any;
  // @Input() fields: any[];
  // @Input() dataLog: any[];

  //#endregion

  //#region Constant

  readonly GEO_TYPES = ['GeoPoint', 'GeoPolygon', 'GeoLineString'];
  readonly POPUP_SIZE = PopupSize;
  readonly isBNH = isBNH;

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = '';
  isHiddenPopup: boolean = true;
  timeline = [];
  actionDetail: {
    before: any;
    after: any;
  };

  _isAdmin: boolean = false;
  _currentRole: string = '';
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  linkTable: ChildTableModel[] = [];
  //popup
  // _data: any = {};
  _dic: LayerFieldsModel[] = [];
  _sortDic: LayerFieldsModel[] = [];
  _layerCode: string = '';
  _layerSubCode: string = '';
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  // _notShowingFields: string[] = PopupConfig.notShowingFields;
  _notShowingFields: string[] = [];
  // _basicInforData: object = {};
  // _detailInforData: object = {};
  _currentLayerFields: LayerFieldsModel[] = [];
  _currentPopupInfoCode: string = '';
  private subscription!: Subscription;

  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  _isMinimizePopup: boolean = false;
  dataLog: any;
  fields: any;

  _popupSize: string = PopupSize.MD;
  actionType = ActionType;
  listActionType = [
    ActionType.Insert,
    ActionType.Delete,
    ActionType.Update,
  ].map((type) => ({
    code: type.toUpperCase(),
    name: this.convertActionName(type),
    severity: this.convertActionType(type),
  }));
  listOrderType = [
    { code: OrderType.Ascending, name: 'Sớm nhất' },
    { code: OrderType.Descending, name: 'Muộn nhất' },
  ];
  filterForm: FormGroup;
  hasValueFilter: boolean;
  id: string;
  // dataLog: any = []
  // fields: any = []
  // pagination: any

  fromDate: any;
  toDate: any;
  pagination: {
    currentPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    pageSize: number;
    totalPages: number;
    totalRecords: number;
  };
  pageIndex = 1;
  pageSize = 10;

  //#endregion

  //#region Constructor

  constructor(
    private _toastrService: ToastrService,
    private _layerListService: LayerListService,
    private _basicService: BasicService,
    private _authService: AuthService,
    private _userPermService: UserPermissionService,
    private _decimalPipe: DecimalPipe,
    private _datePipe: DatePipe,
    private _logService: LogService,
    private popupService: PopupService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    //check permission
    this._isAdmin = this._authService.isAdmin();
    this._currentRole = this._authService.getCurrentRole();

    if (!PopupConfig.position.includes(this.position))
      this.position = 'top-left';

    this.filterForm = new FormGroup({
      searchKey: new FormControl(undefined, []),
      action: new FormControl(undefined, []),
      sort: new FormControl(undefined, []),
      range: new FormControl(undefined, []),
    });

    this.filterForm.get('range').valueChanges.subscribe((value: Date[]) => {
      if (value && value.length === 2) {
        this.fromDate = this.formatDateNg(value[0]);
        this.toDate = this.formatDateNg(value[1]);
      }
    });

    // this._logService.getLogData().subscribe((response:any) => {
    //   if(response.code == 1){
    //     this.pagination = response.pagination

    //     response.fields.forEach(item => {
    //       this.fields.push(item)
    //     })

    //     response.data.forEach(item => {
    //       item.Timestamp = this.convertToGMT7(item.Timestamp)
    //       this.dataLog.push(item)
    //     })
    //   }
    // });
    this.subscription = this.popupService.popupStates$.subscribe((states) => {
      this.isHiddenPopup = !states['popup-log-left'];
    });
  }
  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
  formatDateNg(date: Date): string {
    return date ? date.toLocaleDateString('sv-SE') : null;
  }

  isObject(value: any): boolean {
    let result = value && typeof value === 'object' && !Array.isArray(value);
    return result;
  }

  isObjectV2(data: any, field: any): boolean {
    let value = data[field];
    let result = value && typeof value === 'object' && !Array.isArray(value);
    return result;
  }

  isArray(value: any): boolean {
    return Array.isArray(value);
  }
  isArrayV2(data: any, field: any): boolean {
    let value = data[field];
    let result = Array.isArray(value);
    return result;
  }

  returnArrayV2(data: any, field: any) {
    let value = data[field];
    return value;
  }
  checkHaveValue(data: any, field: any) {
    let value = data[field];
    let check =
      value && value != '' && value != null && value != undefined
        ? true
        : false;
    return check;
  }

  returnObjValueInsert(data: any, field: any) {
    let value = data[field];
    return value.Name;
  }

  //#endregion

  //#region Event

  onScrollDown(ev) {
    if (this.pageIndex >= this.pagination.totalPages) return;
    this.pageIndex++;
    this.loadLog();
  }

  onUp(ev) {
    console.log('scrolled up!', ev);
    console.log(this.pagination);
  }
  onCalendarSelect(event: any, calendarRef: Calendar) {
    const range = this.filterForm.get('range')?.value;
    if (range && range.length === 2 && range[0] && range[1]) {
      calendarRef.overlayVisible = false;
    }
  }

  handleToggleInfor($event) {
    const fieldType = $event as ObjTypeModel;
    fieldType.show = fieldType.show == '1' ? '0' : '1';
  }

  handleToggleBasicInfor() {
    this._isShowBasicInfor = !this._isShowBasicInfor;
  }

  handleToggleDetailInfor() {
    this._isShowDetailInfor = !this._isShowDetailInfor;
  }

  handleTogglePopupMinimize() {
    this._isMinimizePopup = !this._isMinimizePopup;
    // this._popupExtend.close();
  }

  handleTogglePopupSize(size: string) {
    this._popupSize = size;
  }
  onCalendarShow() {
    setTimeout(() => {
      const datepicker = document.querySelector(
        '.p-datepicker.custom-calendar-panel'
      ) as HTMLElement;

      if (datepicker && !datepicker.querySelector('.calendar-close-btn')) {
        const closeBtn = document.createElement('button');
        closeBtn.innerText = '✖';
        closeBtn.className = 'calendar-close-btn';
        closeBtn.type = 'button';
        closeBtn.onclick = (event) => {
          event.stopPropagation();
          this.calendarRef.hideOverlay();
        };

        datepicker.insertBefore(closeBtn, datepicker.firstChild);
      }
    });
  }

  handleHeaderClick() {
    if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
  }

  selectedAction: any;
  selectedType: any;
  selectedTime: any;

  handleActionChange(event: any) {
    this.selectedAction = event.value;
  }

  handleTypeChange(event: any) {
    this.selectedType = event.value;
  }

  @Output() filterSubmitted = new EventEmitter(); // Gửi sự kiện lên cha

  localPagination: any;
  localFields: any[] = [];
  localDataLog: any[] = [];

  ngOnChanges(changes: SimpleChanges) {
    if (changes['pagination']) {
      this.localPagination = changes['pagination'].currentValue;
    }
    if (changes['fields']) {
      this.localFields = [...changes['fields'].currentValue];
    }
    if (changes['dataLog']) {
      this.localDataLog = [...changes['dataLog'].currentValue];
    }
  }

  handleSubmitFilterForm($event) {
    this.hasValueFilter = this.hasFilter();
    this.dataLog = [];
    this.pageIndex = 1;
    this.loadLog();
  }

  handleExportExcel($event) {
    const filterValue = this.filterForm.getRawValue();
    const body = {
      id: this.id,
      sort: filterValue.sort,
      action: filterValue.action,
      start: this.fromDate,
      end: this.toDate,
      objclass: this.currentLayer.code,
    };

    this._logService.exportExcel(body).subscribe(
      (blob: Blob) => {
        if (blob.type === 'application/json')
          blob.text().then((res) => {
            const response = JSON.parse(res) as ApiReturnModel;
            if (response.code === -1)
              this._toastrService.error(response.message);
          });
        else {
          saveAs(
            blob,
            'Log_' + this.id + '_' + new Date().toISOString().slice(0, 10)
          );
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  hangleOpenTab($event) {
    const index = $event.index;
    const item = this.timeline?.[index];
    const docId = item?.DocId;
    this.actionDetail = undefined;
    if (!docId) return;

    this._logService
      .getActionLog({ id: docId })
      .subscribe((response: ApiReturnModel) => {
        if (response.code !== 1) return;
        this.actionDetail = response?.data?.[0]?.content;
        this.getLayerFields(
          this.actionDetail,
          this.currentLayer?.code,
          this.currentLayer?.subCode
        );
      });
  }

  //#endregion

  //#region Data

  // loadLog() {
  //   const value = this.filterForm.getRawValue();
  //   const queryParams = {
  //     table: this.currentLayer.codeOnDb,
  //     id: this.id,
  //     searchKey: value.searchKey,
  //     action: value.action,
  //     sort: value.sort,
  //     start: value?.range?.[0]
  //       ? this._datePipe.transform(value?.range?.[0], 'yyyy-MM-dd')
  //       : undefined,
  //     end: value?.range?.[1]
  //       ? this._datePipe.transform(value?.range?.[1], 'yyyy-MM-dd')
  //       : undefined,
  //   };

  //   this._logService
  //     .getListActionLog(queryParams)
  //     .subscribe((rs: ApiReturnModel) => {
  //       if (rs.code !== 1) return;
  //       this.timeline = rs.data;

  //       this.timeline.forEach(async (event) => {
  //         event.Content = this.convertToLowerCaseField(event.Content);
  //         const objClass = this.getObjClassByDBCode(event.TableName);
  //         event['objClass'] = objClass;
  //         // event['objFields'] = await this.getLayerFields(
  //         //   event.Content,
  //         //   objClass?.code,
  //         //   objClass?.subCode
  //         // );
  //       });
  //       // if (rs.code == 0) {
  //       //   this.timeline = rs.data;

  //       //   this.timeline.forEach(async (event) => {
  //       //     event.Content = this.convertToLowerCaseField(event.Content);
  //       //     const objClass = this.getObjClassByDBCode(event.TableName);
  //       //     event['objClass'] = objClass;
  //       //     event['objFields'] = await this.getLayerFields(
  //       //       event.Content,
  //       //       objClass?.code,
  //       //       objClass?.subCode
  //       //     );
  //       //   });
  //       // } else {
  //       //   if (!this._authService.checkInvalidResponse(rs))
  //       //     this._toastrService.error(rs.message);
  //       // }
  //     });
  // }

  getLayerFields(_data, layerCode, layerSubCode) {
    this._layerListService
      .getLayerFields(layerCode, layerSubCode)
      .subscribe((rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._currentLayerFields = result.data as LayerFieldsModel[];
          this._currentLayerFields = this._currentLayerFields.filter(
            (objField) =>
              objField?.componentUI && objField?.[ObjectFieldShowType.View]
          );
          _data.before = this.checkNotSharingFields(
            _data.before,
            this._currentLayerFields
          );
          _data.after = this.checkNotSharingFields(
            _data.after,
            this._currentLayerFields
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      });
  }

  //#endregion

  //#region Method

  // getObjClassByDBCode(code) {
  //   return this._basicService.listObjClass?.find(
  //     (objClass) => objClass.codeOnDb === code
  //   );
  // }

  getCurrentLayerForPopup(code: string, subCode: string) {
    for (let item of this._basicService.listObjClass) {
      if (item.code === code && item.subCode === subCode) return item;
    }
  }

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  originalOrder() {
    return 0;
  }

  orderBySeqNumber = (old, nw) => {
    if (old?.value?.seqNumber > nw?.value?.seqNumber) {
      return 1;
    } else {
      return -1;
    }
  };

  getValue(fieldCode: string): any {
    if (!fieldCode || !this.dataLog || this.dataLog.length === 0) {
      return 'N/A';
    }

    // Giả sử dataLog có dữ liệu tương ứng
    const record = this.dataLog.find(
      (item) => item.Content?.after?.[fieldCode] !== undefined
    );

    return record ? record.Content.after[fieldCode] : 'Không có dữ liệu';
  }

  isFieldAvailable(data: any, field: any): boolean {
    let result = data.hasOwnProperty(field);
    return result;
  }

  getFieldsForTable(tableName: string) {
    let lsField = this.fields[tableName];
    // Lọc bỏ các phần tử có Code là "CreatedAt" hoặc "UpdatedAt"
    lsField = lsField.filter(
      (field) =>
        field.Code !== 'CreatedAt' &&
        field.Code !== 'UpdatedAt' &&
        field.Code !== 'StatusUpdAt'
    );
    return lsField || [];
  }

  loadLog(callback?: Function) {
    const filterValue = this.filterForm.getRawValue();
    const apiPageSize = Number(this.pagination?.pageSize);
    const pageSize = Math.ceil((window.innerHeight / 800) * this.pageSize);
    const body = {
      id: this.id,
      sort: filterValue.sort,
      action: filterValue.action,
      start: this.fromDate,
      end: this.toDate,
      objclass: this.currentLayer.code,
      pageIndex: this.pageIndex,
      pageSize: !isNaN(apiPageSize)
        ? apiPageSize
        : Math.max(pageSize, this.pageSize),
    };

    this._logService.getLogData(body).subscribe((response: any) => {
      if (response.code == 1) {
        if (response.data.length > 0) {
          if (callback instanceof Function) callback();
        } else {
          this._toastrService.error(
            `Doanh nghiệp không có thông tin lịch sử thay đổi`
          );
        }

        this.pagination = response.pagination;
        this.pageIndex = this.pagination.currentPage;
        this.fields = response.fields;
        const newDataLog = response.data.map((item, index) => ({
          ...item,
          seq:
            (this.pageIndex - 1) * (this.pagination?.pageSize ?? 0) + index + 1,
          tableLabel: this.currentLayer.name,
          actionLabel: this.listActionType?.find(
            (actionType) => item.Action === actionType.code
          )?.name,
          actionSeverity: this.listActionType?.find(
            (actionType) => item.Action === actionType.code
          )?.severity,
        }));
        this.dataLog = [...this.dataLog, ...newDataLog];
      }
    });
  }

  loadLogNew(objclass) {
    const value = this.filterForm.getRawValue();
    const queryParams = {
      objclass: objclass,
      id: this.id,
      // searchKey: value.searchKey,
      action: value.action,
      sort: value.sort,
      start: value?.range?.[0]
        ? this._datePipe.transform(value?.range?.[0], 'yyyy-MM-dd')
        : undefined,
      end: value?.range?.[1]
        ? this._datePipe.transform(value?.range?.[1], 'yyyy-MM-dd')
        : undefined,
    };

    this._logService.getListActionLog(queryParams).subscribe((rs: any) => {
      if (rs.code !== 1) return;
      this.dataLog = rs.data;
      this.fields = rs.fields;

      const newDataLog = rs.data.map((item) => ({
        ...item,
        tableLabel: this.currentLayer.name,
        actionLabel: this.listActionType?.find(
          (actionType) => item.Action === actionType.code
        )?.name,
        actionSeverity: this.listActionType?.find(
          (actionType) => item.Action === actionType.code
        )?.severity,
      }));
      this.dataLog = [...this.dataLog, ...newDataLog];
    });
  }
  mergFieldsForUpdate(data: any) {
    let tblName = data.TableName;
    let lsField = this.fields[tblName];
    lsField = lsField.filter(
      (field) =>
        field.Code !== 'CreatedAt' &&
        field.Code !== 'UpdatedAt' &&
        field.Code !== 'StatusUpdAt'
    );

    // Lấy danh sách các key của object a
    let keysUpdate = Object.keys(data.Content.after);

    // Lọc các phần tử trong b có CodeOnDb trùng với key trong a
    lsField = lsField.filter((item) => keysUpdate.includes(item.CodeOnDb));
    let result = this.compareChanges(
      lsField,
      data.Content.before,
      data.Content.after
    );
    return result;
  }

  compareChanges(field: any[], before: any, after: any) {
    return field
      .filter(
        (f) =>
          before[f.CodeOnDb] !== undefined || after[f.CodeOnDb] !== undefined
      )
      .map((f) => ({
        Code: f.Code,
        CodeOnDb: f.CodeOnDb,
        Name: f.Name,
        before: before[f.CodeOnDb] || null,
        after: after[f.CodeOnDb] || null,
      }));
  }

  open(
    id: string,
    code: string,
    subCode: string,
    objFields: any,
    objClassCode: any
  ) {
    // this._popupExtend.close();
    this.isHiddenPopup = false;
    this._isMinimizePopup = false;
    this._currentLayerFields = objFields;
    this._currentPopupInfoCode = '';

    // this._data = data;
    this.id = id;
    this._layerCode = code;
    this._layerSubCode = subCode;
    this._isShowBasicInfor = true;
    this._isShowDetailInfor = true;
    this.pageIndex = 1;
    this.dataLog = [];

    this.popupService.openPopup('popup-log-left');
    this.popupService.closePopup('popup-log-right');

    this.loadLog();

    // this.getLayerFields(this._layerCode, this._layerSubCode);

    // this.currentLayer = this.getCurrentLayerForPopup(
    //   this._layerCode,
    //   this._layerSubCode
    // );
    // this.linkTable = [];
    // if (Basic.checkValidJSONString(this.currentLayer.extra)) {
    //   let extraData = JSON.parse(this.currentLayer.extra);
    //   if (extraData.childs) {
    //     for (let item of extraData.childs) {
    //       this.linkTable.push(this.processAndRenderColorAndIcon(item));
    //     }
    //   }
    // }
  }

  close() {
    this.isHiddenPopup = true;
    // this.pubSubService.onClosedPopupData();
    // this._popupExtend.close();
    this.filterForm.reset();
    this.hasValueFilter = false;
    this.popupService.closePopup('popup-log-left');
    this.onClose.emit();
  }

  openInfoModal(key: string, title: string, data: any) {
    if (this._currentPopupInfoCode != key) {
      this._currentPopupInfoCode = key;
      // this._popupExtend.open(title, this._popupSize, data, this._layerCode);
    } else {
      this._currentPopupInfoCode = '';
      // this._popupExtend.close();
    }
  }

  // refreshData(data: object) {
  //   if (!data) return;
  //   this._data = data;
  //   this.checkNotSharingFields(this._currentLayerFields);
  // }

  checkNotSharingFieldByObjType(_data, fieldType: ObjTypeModel) {
    const result = {};
    for (let field of this._currentLayerFields) {
      if (field?.fieldType?.code === fieldType?.code) {
        if (field.allowShare === 0 && this._currentRole === 'LGSP') continue;
        result[Basic.lowercaseFirstLetter(field.code)] = {
          value: _data[Basic.lowercaseFirstLetter(field.code)],
          name: field.name,
          seqNumber: field.seqNum,
          dataType: field.dataType,
          parentCode: field.parentCode ? field.parentCode : '',
          parentCondition: field.parentCondition ? field.parentCondition : '',
          componentUi: field.componentUI ? field.componentUI : '',
        };
      }
    }

    return result;
  }

  checkNotSharingFields(_data, layerFields: LayerFieldsModel[]) {
    if (!_data || !layerFields?.length) return;
    //showing all layerfields & check basic || detail data
    // this._basicInforData = [];
    // this._detailInforData = [];
    const data = [];
    for (let field of layerFields) {
      if (!field) continue;

      let value =
        _data[Basic.lowercaseFirstLetter(field.code)] ?? _data[field.code];
      if (!value) continue;

      value = this.checkAndFormatValue(field, value);

      if (this._basicInforFields.includes(field.code.toLowerCase())) {
        data[Basic.lowercaseFirstLetter(field.code)] = {
          value: value,
          name: field.name,
          seqNumber: field.seqNum,
          dataType: field.dataType,
          parentCode: field.parentCode ? field.parentCode : '',
          parentCondition: field.parentCondition ? field.parentCondition : '',
          componentUi: field.componentUI ? field.componentUI : '',
        };
        if (field.allowShare === 0 && this._currentRole === 'LGSP')
          delete data[Basic.lowercaseFirstLetter(field.code)];
      } else {
        if (field?.code === 'StartPointSub') {
          if (_data.startPointObjClass?.code?.includes('Substation')) {
            data[Basic.lowercaseFirstLetter(field.code)] = {
              value: _data.startPoint,
              name: field.name,
              seqNumber: field.seqNum,
              dataType: field.dataType,

              parentCode: field.parentCode ? field.parentCode : '',
              parentCondition: field.parentCondition
                ? field.parentCondition
                : '',
              componentUi: field.componentUI ? field.componentUI : '',
            };
          }
        } else if (field?.code === 'StartPointPole') {
          if (_data.startPointObjClass?.code?.includes('ElectricPole')) {
            data[Basic.lowercaseFirstLetter(field.code)] = {
              value: _data.startPoint,
              name: field.name,
              seqNumber: field.seqNum,
              dataType: field.dataType,
              parentCode: field.parentCode ? field.parentCode : '',
              parentCondition: field.parentCondition
                ? field.parentCondition
                : '',
              componentUi: field.componentUI ? field.componentUI : '',
            };
          }
        } else if (field?.code === 'EndPointSub') {
          if (_data.endPointObjClass?.code?.includes('Substation')) {
            data[Basic.lowercaseFirstLetter(field.code)] = {
              value: _data.endPoint,
              name: field.name,
              seqNumber: field.seqNum,
              dataType: field.dataType,
              parentCode: field.parentCode ? field.parentCode : '',
              parentCondition: field.parentCondition
                ? field.parentCondition
                : '',
              componentUi: field.componentUI ? field.componentUI : '',
            };
          }
        } else if (field?.code === 'EndPointPole') {
          if (_data.endPointObjClass?.code?.includes('ElectricPole')) {
            data[Basic.lowercaseFirstLetter(field.code)] = {
              value: _data.endPoint,
              name: field.name,
              seqNumber: field.seqNum,
              dataType: field.dataType,
              parentCode: field.parentCode ? field.parentCode : '',
              parentCondition: field.parentCondition
                ? field.parentCondition
                : '',
              componentUi: field.componentUI ? field.componentUI : '',
            };
          }
        } else {
          data[Basic.lowercaseFirstLetter(field.code)] = {
            value: value,
            name: field.name,
            seqNumber: field.seqNum,
            dataType: field.dataType,
            parentCode: field.parentCode ? field.parentCode : '',
            parentCondition: field.parentCondition ? field.parentCondition : '',
            componentUi: field.componentUI ? field.componentUI : '',
          };
        }
        if (field.allowShare === 0 && this._currentRole === 'LGSP')
          delete data[Basic.lowercaseFirstLetter(field.code)];
      }
    }
    return data;
  }

  checkConstraintFieldByAnother(
    _data,
    parent: string,
    condition: string
  ): boolean {
    if (!parent || !condition) return true;
    else {
      let checkValueArr = [];
      if (Basic.checkValidJSONString(condition))
        checkValueArr = JSON.parse(condition);
      if (!checkValueArr.length) return true;
      else {
        let bool = false;
        for (let val of checkValueArr) {
          if (
            _data[Basic.lowercaseFirstLetter(parent)] &&
            _data[Basic.lowercaseFirstLetter(parent)].code === val
          ) {
            bool = true;
            break;
          }
        }
        return bool;
      }
    }
  }

  checkAndFormatValue(data: PopupDataModel | any, value: any) {
    if (data.dataType == 'Date') {
      const [year, month, day] = value.split('-');
      return `${day}-${month}-${year}`;
    } else if (data.dataType == 'DateTime') {
      const [date, time] = value.split(' ');
      const [year, month, day] = date.split('-');
      if (time) return `${time} ${day}-${month}-${year}`;
      else return `${day}-${month}-${year}`;
    } else if (
      ['double', 'int', 'float', 'long'].includes(data?.dataType?.toLowerCase())
    ) {
      const number = !isNaN(Number(value))
        ? this._decimalPipe.transform(value, '1.0-10')
        : value;
      return number;
    } else {
      return value?.Name ?? value?.name ?? value.Title ?? value?.title ?? value;
    }
  }

  hasValueByFieldType(fieldType) {
    const result = Object.keys(fieldType)?.length > 0;
    return result;
  }

  formatTextArea(text: string) {
    return AutoFormProcess.formatTextArea(text);
  }

  formatGeoPoint(shapeModel: ShapeModel) {
    const nullMessage = 'Không tồn tại dữ liệu';
    const drawType = shapeModel?.type;
    const coordinates = shapeModel?.coordinates;
    if (!drawType || !coordinates) return nullMessage;

    if (drawType === DrawType.Point) {
      const result = coordinates.join(',') ?? nullMessage;
      return result;
    }

    if (drawType === DrawType.Polygon) {
      const polygonCoordinates = coordinates.map((coordinate) =>
        coordinate.join('<br/>')
      );
      const result = polygonCoordinates ?? nullMessage;
      return result;
    }

    if (drawType === DrawType.LineString) {
      const lineStringCoordinates = coordinates
        .map((coordinate) => coordinate.join(','))
        ?.join('<br/>');
      const result = lineStringCoordinates ?? nullMessage;
      return result;
    }

    return nullMessage;
  }

  formatDate(date: string) {
    const [year, month, day] = date.split('-');
    return `${day}-${month}-${year}`;
  }

  checkType(value) {
    return typeof value;
  }

  checkNotShowingField(field: string) {
    if (this._notShowingFields.includes(field)) return false;
    else return true;
  }

  isValid() {
    const isActiveForLDG = this._basicService.isActiveForLDG();
    const listValidObjClass = ['IndustrialCluster', 'Market', 'PetrolStation'];
    const result =
      isActiveForLDG && listValidObjClass.includes(this._layerCode);
    return result;
  }

  convertToLowerCaseField(data) {
    const array =
      Object.entries(data)?.map(([key, value]) => ({
        [key !== 'OBJECTID' ? Basic.lowercaseFirstLetter(key) : key]: value,
      })) ?? [];
    const result = Object.assign({}, ...array);
    return result;
  }

  convertActionName(actionType: ActionType) {
    switch (actionType?.toLowerCase()) {
      case ActionType.Insert:
        return 'Thêm mới';
      case ActionType.Update:
        return 'Cập nhật';
      case ActionType.Delete:
        return 'Xóa';
      default:
        return 'Không rõ';
    }
  }

  convertActionType(actionType: ActionType) {
    switch (actionType?.toLowerCase()) {
      case ActionType.Insert:
        return 'success';
      case ActionType.Update:
        return 'primary';
      case ActionType.Delete:
        return 'danger';
      default:
        return 'info';
    }
  }

  hasFilter() {
    const value = this.filterForm.getRawValue();
    const hasValue = Object.values(value).some(Boolean);
    return hasValue;
  }

  getKeyValue(value) {
    return value ? Object.entries(value) : [];
  }

  //#endregion
}
