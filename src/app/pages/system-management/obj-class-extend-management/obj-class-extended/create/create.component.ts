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
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { ModelType } from '@app/shared/enums/model-type.enum';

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
  set parentObjClass(value: ObjClassV2Model) {
    this._parentObjClass = value;
  }
  get parentObjClass() {
    return this._parentObjClass;
  }
  @Input()
  set listGroupObjClass(value: GroupObjClassModel[]) {
    this._listGroupObjClass = value;
  }
  get listGroupObjClass() {
    return this._listGroupObjClass ?? [];
  }

  @Output() onSubmit = new EventEmitter<ObjClassV2Model>();

  @ViewChild('updateNameModal') modal: any;

  //#endregion

  //#region Constant

  readonly DRAW_TYPE = DrawType;
  readonly MODEL_TYPE = ModelType;

  //#endregion

  //#region Variable

  private _objClass: ObjClassV2Model;
  private _parentObjClass: ObjClassV2Model;
  private _listGroupObjClass: GroupObjClassModel[];

  closeResult: string;
  modalReference: NgbModalRef;

  title: string;
  actionType: string;
  icon: string = 'fa fa-list-alt';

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
  get parentObjClassCode() {
    return this.actionFormGroup.get('parentObjClassCode');
  }
  get hasPerm() {
    return this.actionFormGroup.get('hasPerm');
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

  //#endregion

  //#region Constructor

  constructor(private modalService: NgbModal) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'update';
    this.actionFormGroup = new FormGroup({
      id: new FormControl(),
      code: new FormControl({ value: '', disabled: true }, [
        Validators.required,
        Validator.Anphanumeric,
      ]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      parentObjClassCode: new FormControl(this.parentObjClass?.code),
      hasPerm: new FormControl('1', [Validators.required]),
      hasShape: new FormControl(null, [Validators.required]),
      shapeType: new FormControl(DrawType.Point, [Validators.required]),
      allowShare: new FormControl(null, [Validators.required]),
      allowStatistic: new FormControl(null, [Validators.required]),
    });
  }

  //#endregion

  //#region Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSubmit() {
    const form = this.actionFormGroup.value;
    form.parentObjClassCode = this.parentObjClass?.code;
    const data = {
      id: this.id?.value,
      code: this.code?.value,
      name: Basic.trimAndRemoveDoubleSpace(this.name?.value),
      parentObjClassCode: this.parentObjClassCode?.value
        ? this.parentObjClass?.code
        : form.parentObjClassCode,
      funcModuleCode: 'FMITDL',
      hasPerm: this.hasPerm?.value,
      hasShape: this.hasShape?.value,
      allowShare: this.allowShare?.value,
      allowStatistic: this.allowStatistic?.value,
    } as ObjClassV2Model;
    if (this.icon) data.iconUrl = this.icon;
    this.onSubmit.emit(data);
    this.modalReference.close();
  }

  handleHasShapeComboboxChange($event) {
    const combobox = $event as HTMLSelectElement;
    if (!combobox) return;

    if (combobox.value === '0') this.shapeType.disable();

    if (combobox.value === '1') this.shapeType.enable();

    return combobox.value === '1';
  }

  handleIconPickerSelect(newIcon) {
    this.icon = newIcon;
  }

  //#endregion

  //#region Method

  open(type: string, objClass: ObjClassV2Model, data?: ObjClassV2Model) {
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
        ? 'obj-field-extended-management_title-create'
        : 'obj-field-extended-management_title-update';

    this.objClass = objClass;
    if (objClass?.type === ModelType.Dynamic) this.actionFormGroup.enable();
    else {
      this.actionFormGroup.disable();
      this.title = 'obj-field-extended-management_title-detail';
    }
  }

  close() {
    this.modalReference.close();
  }

  private _setFormData(data: ObjClassV2Model) {
    this.actionFormGroup.reset();
    if (this.actionType === 'update') {
      this.code.disable();
    } else {
      this.code.enable();
      this.hasPerm.setValue('1');
      this.shapeType.setValue(DrawType.Point);
    }
    if (!data) {
      return;
    }
    this.actionFormGroup.setValue({
      id: data.id ? data.id : '',
      code: data.code ? data.code : '',
      name: data.name ? data.name : '',
      //objClassGroupId: data.objClassGroupId ? data.objClassGroupId : this.groupObjClass?.id,
      parentObjClassCode: data.parentObjClassCode
        ? data.parentObjClassCode
        : this.parentObjClass?.code,
      hasPerm: data.hasPerm,
      hasShape: data.hasShape,
      shapeType: data.shapeType ?? DrawType.Point,
      allowShare: data.allowShare,
      allowStatistic: data.allowStatistic,
    });
    this.icon = data.iconUrl ?? this.icon;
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
