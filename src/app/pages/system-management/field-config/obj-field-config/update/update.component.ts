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
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import {
  LayerFieldsModel,
  ObjTypeModel,
  UpdateObjFieldModel,
} from '@shared/models/layerlist.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { MainService } from '@app/core/services/main/main.service';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'update',
  templateUrl: './update.component.html',
  styleUrls: ['./update.component.scss'],
})
export class UpdateComponent implements OnInit {
  @Input() size: string;
  @Output() onUpdateSuccess = new EventEmitter<object>();

  @ViewChild('updateNameModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = false;
  actionType: string;

  id: string;
  data: LayerFieldsModel = this.layerListService.sampleLayerField;
  listObjFieldType: ObjTypeModel[] = [];

  constructor(
    public authService: AuthService,
    private layerListService: LayerListService,
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private _mainService: MainService,
    private _basicService: BasicService
  ) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'update';
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      nameEn: new FormControl('', [
        Validators.required,
        Validator.TextValidator,
      ]),
      seqNum: new FormControl('', [
        Validators.required,
        Validators.max(99),
        Validators.min(1),
      ]),
      required: new FormControl('', [Validators.required]),
      allowStatistic: new FormControl('', []),
      fieldTypeId: new FormControl('', []),
    });
  }

  ngOnInit(): void {
    this._getListObjFieldType();
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get nameEn() {
    return this.actionFormGroup.get('nameEn');
  }
  get seqNum() {
    return this.actionFormGroup.get('seqNum');
  }
  get required() {
    return this.actionFormGroup.get('required');
  }
  get allowStatistic() {
    return this.actionFormGroup.get('allowStatistic');
  }
  get fieldTypeId() {
    return this.actionFormGroup.get('fieldTypeId');
  }

  clickLink() {
    let form = this.actionFormGroup.value;
    let updateData = {
      name: Basic.trimAndRemoveDoubleSpace(form.name),
      nameEn: Basic.trimAndRemoveDoubleSpace(form.nameEn),
      seqNum: parseFloat(form.seqNum),
      required:
        this.data.required == 2 || this.data.required == 3
          ? this.data.required
          : parseFloat(form.required),
    } as UpdateObjFieldModel;
    let allowStatsNum = parseFloat(form.allowStatistic);
    if (allowStatsNum === 0 || allowStatsNum === 1)
      updateData.allowStatistic = allowStatsNum;
    const fieldType = this.listObjFieldType.find(
      (objFieldType) => objFieldType.id === form.fieldTypeId
    );
    if (fieldType) {
      updateData.fieldType = fieldType;
    }
    this.submit(this.id, updateData);
  }

  open(objField: LayerFieldsModel) {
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
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
    this.actionType = 'update';
    this.id = objField.id;
    this.data = objField;
    this.loadData();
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

  close() {
    this.modalReference.close();
  }

  loadData() {
    this.actionFormGroup.reset();
    this.actionFormGroup.setValue({
      name: this.data.name ? this.data.name : '',
      nameEn: this.data.nameEn ? this.data.nameEn : '',
      seqNum: this.data.seqNum ? this.data.seqNum : null,
      required:
        typeof this.data.required === 'number' ? this.data.required : null,
      allowStatistic:
        typeof this.data.allowStatistic === 'number'
          ? this.data.allowStatistic
          : null,
      fieldTypeId: this.data.fieldType?.id ?? '',
    });
  }

  submit(id: string, data: UpdateObjFieldModel) {
    this.layerListService.updateLayerFieldName(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('data_sharing-update_fields_success')
          );
          this.close();
          this.onUpdateSuccess.emit();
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

  private _getListObjFieldType() {
    this._mainService
      .getSortedListObjTypesByObjClass('FieldType', 'name', 'asc')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjFieldType = result.data;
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

  isLDG() {
    return this._basicService.isActiveForLDG();
  }
}
