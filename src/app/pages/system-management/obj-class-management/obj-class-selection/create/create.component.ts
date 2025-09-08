import {
  Component,
  OnInit,
  Input,
  ViewChild,
  Output,
  EventEmitter,
} from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { Basic } from '@app/core/lib/basic';
import {
  GroupObjClassModel,
  ObjClassV2Model,
} from '@app/shared/models/main.model';
import { FuncModuleModel } from '@app/pages/system-management/shared/models/permission.model';
import { UserService } from '@app/pages/user/shared/services/user.service';
import { FileSizeType } from '@app/shared/enums/file-size-type.enum';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DrawType } from '@app/core/map/enums/drawType';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';

@Component({
  selector: 'create-obj-class',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateObjClassComponent implements OnInit {
  //#region Input, Output

  @Input() size: string;
  @Input()
  set objClass(value: ObjClassV2Model) {
    this._objClass = value;
  }
  get objClass() {
    return this._objClass;
  }
  @Input()
  set groupObjClass(value: GroupObjClassModel) {
    this._groupObjClass = value;
  }
  get groupObjClass() {
    return this._groupObjClass;
  }
  @Input()
  set listGroupObjClass(value: GroupObjClassModel[]) {
    this._listGroupObjClass = value;
  }
  get listGroupObjClass() {
    if (!this._listGroupObjClass?.length) return [this._otherGroupObjClass];
    return [this._otherGroupObjClass, ...this._listGroupObjClass];
  }
  @Input()
  set listFuncModule(value: FuncModuleModel[]) {
    this._listFuncModule = value;
  }
  get listFuncModule() {
    return this._listFuncModule ?? [];
  }

  @Output() onSubmit = new EventEmitter<ObjClassV2Model>();

  @ViewChild('updateNameModal') modal: any;

  //#endregion

  //#region Constant

  readonly DRAW_TYPE = DrawType;
  readonly NOT_STATISTIC_FUNC_MODULE_CODE = [
    FuncModuleCode.FMCCA,
    FuncModuleCode.FMITCA,
  ];

  //#endregion

  //#region Variable

  private _objClass: ObjClassV2Model;
  private _groupObjClass: GroupObjClassModel;
  private _listGroupObjClass: GroupObjClassModel[];
  private _listFuncModule: FuncModuleModel[];
  private _otherGroupObjClass: GroupObjClassModel = {
    id: 'other',
    seq: -1,
    code: 'other',
    name: 'Nhóm khác',
    nameEn: 'Other',
  };

  closeResult: string;
  modalReference: NgbModalRef;

  title: string;
  actionType: string;

  // Reactive Form
  actionFormGroup: FormGroup;
  get id() {
    return this.actionFormGroup.get('id');
  }
  get code() {
    return this.actionFormGroup.get('code');
  }
  get name() {
    return this.actionFormGroup.get('name');
  }
  get objClassGroupId() {
    return this.actionFormGroup.get('objClassGroupId');
  }
  get funcModuleCode() {
    return this.actionFormGroup.get('funcModuleCode');
  }
  get hasPerm() {
    return this.actionFormGroup.get('hasPerm');
  }
  get hasTimestamp() {
    return this.actionFormGroup.get('hasTimestamp');
  }
  get hasShape() {
    return this.actionFormGroup.get('hasShape');
  }
  get shapeType() {
    return this.actionFormGroup.get('shapeType');
  }
  get allowShare() {
    return this.actionFormGroup.get('allowShare');
  }
  get allowStatistic() {
    return this.actionFormGroup.get('allowStatistic');
  }

  // icon
  fileUpload: any;
  token: string;
  imgUrl: string | ArrayBuffer;
  iconUrl: string;
  isUploading: boolean = false;
  type_icon: string =
    'image/xbm image/tiff image/jfif image/ico image/gif image/svg image/svgz image/webp image/jpeg image/jpg image/png';

  //#endregion

  //#region Constructor

  constructor(
    private modalService: NgbModal,
    public userService: UserService,
    public toast: ToastrService,
    public translate: TranslateService,
    public authService: AuthService
  ) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'update';
  }

  //#endregion

  //#region Hook

  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({
      id: new FormControl(),
      code: new FormControl({ value: '', disabled: true }, [
        Validators.required,
        Validator.Anphanumeric,
      ]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      objClassGroupId: new FormControl(this.groupObjClass, [
        Validators.required,
      ]),
      funcModuleCode: new FormControl('', [Validators.required]),
      hasPerm: new FormControl('1', [Validators.required]),
      hasTimestamp: new FormControl('0', []),
      hasShape: new FormControl(null, [Validators.required]),
      shapeType: new FormControl(DrawType.Point, [Validators.required]),
      allowShare: new FormControl(null, [Validators.required]),
      allowStatistic: new FormControl(null),
    });
  }

  //#endregion

  //#region Event

  handleSubmit() {
    const data = {
      id: this.id?.value,
      code: this.code?.value,
      name: Basic.trimAndRemoveDoubleSpace(this.name?.value),
      objClassGroupId: this.objClassGroupId?.value,
      objClassGroup: this.listGroupObjClass.find(
        (group) => group.id === this.objClassGroupId?.value
      ),
      funcModuleCode: this.funcModuleCode?.value,
      funcModule: this.listFuncModule.find(
        (funcModule) => funcModule.code === this.funcModuleCode?.value
      ),
      hasPerm: this.hasPerm?.value,
      hasTimestamp: this.hasTimestamp?.value,
      hasShape: this.hasShape?.value,
      shapeType: this.shapeType?.value,
      allowShare: this.allowShare?.value,
      allowStatistic: this.allowStatistic?.value,
      iconUrl: this.iconUrl,
    } as ObjClassV2Model;

    this.onSubmit.emit(data);
    this.modalReference.close();
  }

  // icon
  async onFileSelected($event) {
    let file = $event.target.files[0] as File;
    //check if upload file
    if (file) {
      this.fileUpload = null;
      //
      let type = file.type;
      let size = file.size;
      //rename input
      let fileName = Basic.removeAllSpaces(file.name);
      let sizeInMB = Basic.formatFileSize(size, FileSizeType.mb);
      if (this.type_icon.includes(type)) {
        // if (sizeInMB <= 15) {
        this.imgUrl = null;
        this.iconUrl = null;
        //convert new file
        let blob = file.slice(0, size, type);
        this.fileUpload = new File([blob], fileName, { type: type });
        // //review avatar
        // const reader = new FileReader();
        // reader.onload = (e) => (this.imgUrl = reader.result);
        // reader.readAsDataURL(this.fileUpload);
        // get the link
        this.isUploading = true;
        await this.getLinkIcon();
        // } else
        //   this.toast.error(
        //     this.translate.instant('layer_config_icon_error-filesize')
        //   );
      } else
        this.toast.error(
          this.translate.instant('layer_config_icon_error-filetype')
        );
    }
  }

  handleFuncModuleComboboxChange($event) {
    const funcModuleCode = this.funcModuleCode.value;
    this.hasShape?.enable();
    if (
      funcModuleCode === FuncModuleCode.FMITCA ||
      funcModuleCode === FuncModuleCode.FMCCA
    ) {
      this.hasShape?.setValue('0');
      this.hasShape?.disable();
      return;
    }
  }

  handleHasShapeComboboxChange($event) {
    const combobox = $event as HTMLSelectElement;
    if (!combobox) return;

    if (combobox.value === '0') this.shapeType.disable();
    if (combobox.value === '1') this.shapeType.enable();
    return combobox.value === '1';
  }

  //#endregion

  //#region Data

  async getLinkIcon() {
    this.userService.uploadAvatar(this.fileUpload).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.iconUrl = result.data[0].downloadFileURI;
          this.imgUrl = result.data[0].downloadFileURI;
          this.isUploading = false;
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

  //#endregion

  //#region Method

  open(type: string, data?: ObjClassV2Model) {
    this.actionType = type;
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this._getDismissReason(reason)}`;
      }
    );

    this._setFormData(data);
    this.title =
      this.actionType === 'create'
        ? 'obj-class-management_title-create'
        : 'obj-class-management_title-update';
  }

  close() {
    this.modalReference.close();
  }

  private _setFormData(data: ObjClassV2Model) {
    this.actionFormGroup.reset();
    this.actionFormGroup
      .get('objClassGroupId')
      .setValue(
        data?.objClassGroupId ? data?.objClassGroupId : this.groupObjClass?.id
      );

    if (this.actionType === 'update') {
      this.code.disable();
    } else {
      this.code.enable();
      this.hasPerm.setValue('1');
      this.hasTimestamp.setValue('0');
      this.shapeType.setValue(DrawType.Point);
      this.imgUrl = null;
      this.iconUrl = null;
    }

    if (!data) return;

    const lockHasShapeField =
      data.funcModuleCode === FuncModuleCode.FMITCA ||
      data.funcModuleCode === FuncModuleCode.FMCCA;
    if (lockHasShapeField) this.hasShape?.disable();

    this.actionFormGroup.setValue({
      id: data.id ? data.id : '',
      code: data.code ? data.code : '',
      name: data.name ? data.name : '',
      objClassGroupId: data.objClassGroupId
        ? data.objClassGroupId
        : this.groupObjClass?.id,
      funcModuleCode: data.funcModuleCode ? data.funcModuleCode : '',
      hasPerm: data?.hasPerm ?? '1',
      hasTimestamp: data?.hasTimestamp ?? '0',
      hasShape: lockHasShapeField ? '0' : data?.hasShape ?? null,
      shapeType: data?.shapeType ?? DrawType.Point,
      allowShare: data?.allowShare ?? '',
      allowStatistic: data?.allowStatistic ?? '',
    });

    //icon
    if (data.iconUrl) {
      this.imgUrl = data.iconUrl;
      this.iconUrl = data.iconUrl;
    } else {
      this.imgUrl = null;
      this.iconUrl = null;
    }
  }

  private _getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  //#endregion
}
