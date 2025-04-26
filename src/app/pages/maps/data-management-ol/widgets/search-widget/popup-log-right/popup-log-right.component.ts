import {
  Component,
  OnInit,
  Output,
  Input,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListModel, PopupDataModel } from '@shared/models/layerlist.model';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AuthService } from '@core/services/auth/auth.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { AutoFormProcess } from '@core/lib/auto-form-process';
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
import { Severity } from '@app/shared/enums/severity.enum';
import { saveAs } from 'file-saver';
import { PopupService } from '../../../shared/services/popup.service';
import { Subscription } from 'rxjs';
import { Calendar } from 'primeng/calendar';

@Component({
  selector: 'popup-log-right',
  templateUrl: './popup-log-right.component.html',
  styleUrls: ['./popup-log-right.component.scss'],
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
export class PopupLogRightComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(PopupLogRightComponent) _popupLog: PopupLogRightComponent;
  @ViewChild('calendarRef') calendarRef!: Calendar;

  @Input() position: string;
  @Input() title: string;
  @Input() listFieldType: ObjTypeModel[] = [];
  @Input() currentLayer: LayerListModel;

  @Output() onClose = new EventEmitter<object>();
  @Output() onDeleteFeature = new EventEmitter<object>();
  @Output() onUpdateFeature = new EventEmitter<object>();
  @Output() onMoveToCoordinates = new EventEmitter<object>();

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

  _currentRole: string = '';
  _layerCode: string = '';
  _layerSubCode: string = '';
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  _notShowingFields: string[] = [];
  _currentLayerFields: LayerFieldsModel[] = [];
  _currentPopupInfoCode: string = '';
  _isMinimizePopup: boolean = false;

  _popupSize: string = PopupSize.MD;
  actionType = ActionType;
  listActionType = [ActionType.Insert, ActionType.Delete].map((type) => ({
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
  dataLog: any = [];
  fields: any = [];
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

  fromDate: any;
  toDate: any;

  private subscription!: Subscription;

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
      if (!value) {
        this.fromDate = undefined;
        this.toDate = undefined;
      } else if (value.length === 2) {
        this.fromDate = this.formatDateNg(value[0]);
        this.toDate = this.formatDateNg(value[1]);
      }
    });
    this.subscription = this.popupService.popupStates$.subscribe((states) => {
      this.isHiddenPopup = !states['popup-log-right'];
    });
  }
  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
  formatDateNg(date: Date): string {
    return date ? date.toLocaleDateString('sv-SE') : null;
  }

  isObject(value: any): boolean {
    return value && typeof value === 'object' && !Array.isArray(value);
  }

  isArray(value: any): boolean {
    return Array.isArray(value);
  }

  //#endregion

  //#region Event

  onScrollDown(ev) {
    if (this.pageIndex >= this.pagination.totalPages) return;
    this.pageIndex++;
    this.loadLog();
  }

  handleToggleInfor($event) {
    const fieldType = $event as ObjTypeModel;
    fieldType.show = fieldType.show == '1' ? '0' : '1';
  }

  handleTogglePopupMinimize() {
    this._isMinimizePopup = !this._isMinimizePopup;
    // this._popupExtend.close();
  }

  handleTogglePopupSize(size: string) {
    this._popupSize = size;
    if (this._popupSize === this.POPUP_SIZE.LG) {
      this.popupService.closePopup('groupBtnPopup');
      this.popupService.closePopup('popup-data');
    } else {
      this.popupService.openPopup('groupBtnPopup');
    }
  }

  handleHeaderClick() {
    if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
  }

  handleSubmitFilterForm($event) {
    this.hasValueFilter = this.hasFilter();
    this.pageIndex = 1;
    this.dataLog = [];
    this.loadLog();
  }

  handleExportExcel($event) {
    const filterValue = this.filterForm.getRawValue();
    const body = {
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
            'Log_' +
              this.currentLayer.code +
              '_' +
              new Date().toISOString().slice(0, 10)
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
  onCalendarSelect(event: any, calendarRef: Calendar) {
    const range = this.filterForm.get('range')?.value;
    if (range && range.length === 2 && range[0] && range[1]) {
      calendarRef.overlayVisible = false;
    }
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
  //#endregion

  //#region Data

  loadLog(callback?: Function) {
    const filterValue = this.filterForm.getRawValue();
    const apiPageSize = Number(this.pagination?.pageSize);
    const pageSize = Math.ceil((window.innerHeight / 800) * this.pageSize);
    const body = {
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
            `Lớp dữ liệu "${this.currentLayer.name}" không có thông tin lịch sử thay đổi`
          );
        }

        this.pagination = response.pagination;
        this.pageIndex = this.pagination.currentPage;
        this.fields = [...response.fields];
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

  open(id: string, code: string, subCode: string, objFields, objClass) {
    if (!objClass) {
      this._toastrService.error(
        'Vui lòng chọn lớp dữ liệu để xem thông tin lịch sử thay đổi'
      );
      return;
    }

    this._currentLayerFields = objFields;
    this._currentPopupInfoCode = '';

    this.id = id;
    this._layerCode = code;
    this._layerSubCode = subCode;
    this.currentLayer = objClass;
    this.pageIndex = 1;
    this.dataLog = [];

    this.loadLog(() => {
      this.isHiddenPopup = false;
      this.popupService.openPopup('popup-log-right');
      this.popupService.closePopup('popup-log-left');
      this._isMinimizePopup = false;
    });
  }

  close() {
    this.isHiddenPopup = true;
    this.filterForm.reset();
    this.hasValueFilter = false;
    this.popupService.closePopup('popup-log-right');
    this.onClose.emit();
  }

  openInfoModal(key: string, title: string, data: any) {
    if (this._currentPopupInfoCode != key) {
      this._currentPopupInfoCode = key;
    } else {
      this._currentPopupInfoCode = '';
    }
  }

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
        return Severity.Success;
      case ActionType.Update:
        return Severity.Primary;
      case ActionType.Delete:
        return Severity.Danger;
      default:
        return Severity.Info;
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
