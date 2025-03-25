import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ExtendedDataService } from '@app/pages/industrial-promotion/shared/services/extended-data.service';
import { BaseEntModel } from '@app/shared/models/main.model';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionLinkTableMngModal') modal: any;

  @Input() centerPage: boolean;
  @Input() size: string = ModalSize.LG;
  @Input() selectedYear: any;
  // @Input() selectedBaseEnt: BaseEntModel;

  @Output() onActionSuccess = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  actionType: string = 'create';
  objClassCode: string;
  isCreateModal: boolean = true;
  updateDataId: string = '';
  showingData: any;
  _returnData: object = {};
  objFields: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _extendedDataService: ExtendedDataService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
  }

  //#endregion

  //#region Event

  handleSubmit($event) {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      data['Year'] = this.selectedYear?.name;

      // if (!data['IndustrialCluster'])
      //   data['IndustrialCluster'] = this.selectedBaseEnt;
      // if (!data['IndClusterCode'])
      //   data['IndClusterCode'] = this.selectedBaseEnt?.code;
      // if (!data['IndClusterName'])
      //   data['IndClusterName'] = this.selectedBaseEnt?.name;
      // if (!data['Address']) data['Address'] = this.selectedBaseEnt?.address;

      if (this.isCreateModal) {
        this._create(data);
      } else {
        this._update(this.updateDataId, data);
      }
    } else {
      AutoFormProcess.showFieldErrors(
        requirementData,
        this._toastrService,
        this._translateService
      );
    }
  }

  handleClose($event) {
    this.close();
  }

  handleFormChange($event) {
    this._returnData = $event;

    const selectedBaseEnt = this._returnData?.['IndustrialCluster']?.object;
    if (this._returnData['IndClusterCode'])
      this._returnData['IndClusterCode'].value = selectedBaseEnt?.code;
    if (this._returnData['IndClusterName'])
      this._returnData['IndClusterName'].value = selectedBaseEnt?.name;
    if (this._returnData['Address'])
      this._returnData['Address'].value = selectedBaseEnt?.address;
  }

  //#endregion

  //#region Data

  private _create(data) {
    this._extendedDataService.createData(this.objClassCode, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_create_success')
          );
          this.onActionSuccess.emit();
          this.close();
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

  private _update(id: string, data) {
    this._extendedDataService.updateData(this.objClassCode, id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_update_success')
          );
          this.onActionSuccess.emit();
          this.close();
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

  //#endregion

  //#region Method

  open(objFields, data: any, actionType: string, objClassCode: string) {
    //reset data
    this.objFields = this.filterObjFields(objFields);
    this.objClassCode = objClassCode;
    this.actionType = actionType;
    this.showingData = data;
    this.checkActionType(this.actionType);
  }

  checkActionType(actionType: string) {
    if (actionType == 'create') {
      this.isCreateModal = true;
      this.showingData = null;
    }

    if (actionType == 'update') {
      this.isCreateModal = false;
      if (this.showingData) this.updateDataId = this.showingData.id;
    }
    this._returnData = this.filterNotInputFields(
      this.showingData,
      this.objFields
    );
    this._returnData = this.flattenData(this._returnData);
    this.openModal();
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  openModal() {
    this.modalReference = this._modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this._returnData = {};
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  close() {
    this.modalReference.close();
  }

  filterNotInputFields(data, objFields) {
    const result = AutoFormProcess.FormatToShowing(
      data,
      this.isCreateModal,
      objFields,
      []
    );

    // if (result['IndustrialCluster'])
    //   result['IndustrialCluster'].value = this.selectedBaseEnt;
    // if (result['IndClusterCode'])
    //   result['IndClusterCode'].value = this.selectedBaseEnt?.code;
    // if (result['IndClusterName'])
    //   result['IndClusterName'].value = this.selectedBaseEnt?.name;
    // if (result['Address'])
    //   result['Address'].value = this.selectedBaseEnt?.address;

    return result;
  }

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

  filterObjFields(objFields) {
    return Basic.filterObjFields(
      objFields,
      this.isCreateModal
        ? ObjectFieldShowType.Create
        : ObjectFieldShowType.Update
    );
  }

  isDisabled() {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    return !requirementData;
  }
  flattenData(data: any): { [key: string]: any } {
    const flatData: { [key: string]: any } = {};
    const validKeys = Object.keys(data).filter(
      key => key !== 'applyFields' && typeof data[key] === 'object' && data[key] !== null
    );
  
    validKeys.forEach(key => {
      const item = data[key];
      // Chuẩn hóa componentUi/componentUI cho trường cấp cao
      const componentUi = item.componentUi || item.componentUI || this.inferComponentUi(item.dataType || item.type);
      flatData[key] = {
        ...item,
        value: item.value || null,
        componentUi: componentUi,
        parentCode: item.parentCode || '',
        parentCondition: item.parentCondition || '',
        seqNum: item.seqNum || item.seqNumber || 0
      };
  
      if (item.children && item.children.length > 0) {
        item.children.forEach((child: any) => {
          // Chuẩn hóa componentUi/componentUI và đổi dataType thành type cho child
          const childComponentUi = child.componentUi || child.componentUI || this.inferComponentUi(child.dataType || child.type);
          flatData[child.code] = {
            ...child,
            type: child.dataType || child.type || 'string', // Đổi dataType thành type, mặc định là 'string' nếu không có
            value: child.value || null,
            componentUi: childComponentUi,
            parentCode: child.parentCode || '',
            parentCondition: child.parentCondition || '',
            seqNum: child.seqNum || child.seqNumber || 0
          };
          // Xóa dataType nếu không muốn giữ lại
          delete flatData[child.code].dataType;
        });
      }
    });
  
    return flatData;
  }
  
  inferComponentUi(dataType: string): string {
    switch (dataType) {
      case 'ObjType':
        return 'Combobox(SingleChoice)';
      case 'string':
        return 'InputText';
      case 'DateTime':
        return 'Calendar(DateTime)';
      default:
        return 'InputText';
    }
  }
  //#endregion
}
