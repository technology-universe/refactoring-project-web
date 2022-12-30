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
import { GroupObjClassModel } from '@app/shared/models/main.model';

@Component({
  selector: 'create-group-obj-class',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @Input() size: string;

  @Output() onSubmit = new EventEmitter<GroupObjClassModel>();

  @ViewChild('updateNameModal') modal: any;

  //#endregion

  //#region Variable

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
  get nameEn() {
    return this.actionFormGroup.get('nameEn');
  }
  get seq() {
    return this.actionFormGroup.get('seq');
  }

  //#endregion

  //#region Constructor

  constructor(private modalService: NgbModal) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'update';
    this.actionFormGroup = new FormGroup({
      id: new FormControl(),
      code: new FormControl('', [Validators.required]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      nameEn: new FormControl('', [Validator.TextValidator]),
      seq: new FormControl('', [
        Validators.required,
        Validators.max(999),
        Validators.min(1),
      ]),
    });
  }

  //#endregion

  //#region Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSubmit() {
    const form = this.actionFormGroup.value;
    const data = {
      id: form.id,
      code: form.code,
      name: Basic.trimAndRemoveDoubleSpace(form.name),
      nameEn: Basic.trimAndRemoveDoubleSpace(form.nameEn),
      seq: parseFloat(form.seq),
    } as GroupObjClassModel;
    this.onSubmit.emit(data);
    this.modalReference.close();
  }

  //#endregion

  //#region Method

  open(type: string, data?: GroupObjClassModel) {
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
        ? 'obj-class-management-field_group_obj_class_title-create'
        : 'obj-class-management-field_group_obj_class_title-update';
  }

  close() {
    this.modalReference.close();
  }

  private _setFormData(data: GroupObjClassModel) {
    this.actionFormGroup.reset();
    if (!data) return;

    this.actionFormGroup.setValue({
      id: data.id ? data.id : '',
      code: data.code ? data.code : '',
      name: data.name ? data.name : '',
      nameEn: data.nameEn ? data.nameEn : '',
      seq: data.seq ? data.seq : null,
    });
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
