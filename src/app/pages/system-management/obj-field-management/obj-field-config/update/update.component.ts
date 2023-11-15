import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { LayerFieldsModel, UpdateObjFieldModel } from '@shared/models/layerlist.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'update',
  templateUrl: './update.component.html',
  styleUrls: ['./update.component.scss']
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

  constructor(public authService: AuthService, private layerListService: LayerListService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'update';
    this.actionFormGroup = new FormGroup({
      code: new FormControl({value: '', disabled: true}, [Validators.required, Validator.CodePlusValidator]),
      codeOnDb: new FormControl({value: '', disabled: true}, [Validators.required, Validator.CodePlusValidator]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      nameEn: new FormControl('', [Validators.required, Validator.EnglishValidator]),
      seqNum: new FormControl('', [Validators.required, Validators.max(99), Validators.min(1)]),
      required: new FormControl('', [Validators.required]),
      allowStatistic:  new FormControl('', [])
    })
  }

  ngOnInit(): void {
  }

  get code() {
    return this.actionFormGroup.get('code');
  }
  get codeOnDb() {
    return this.actionFormGroup.get('codeOnDb');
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

  clickLink(){
    let form = this.actionFormGroup.value;
    let updateData = {
      name: Basic.trimAndRemoveDoubleSpace(form.name),
      nameEn: Basic.trimAndRemoveDoubleSpace(form.nameEn),
      seqNum: parseFloat(form.seqNum),
      required: (this.data.required == 2 || this.data.required == 3) ? this.data.required : parseFloat(form.required)
    } as UpdateObjFieldModel;
    let allowStatsNum = parseFloat(form.allowStatistic);
    if (allowStatsNum === 0 || allowStatsNum === 1) updateData.allowStatistic = allowStatsNum;
    this.submit(this.id, updateData);
  }

  open(objField: LayerFieldsModel) {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.actionType = "update";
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
      return  `with: ${reason}`;
    }
  }

  close(){
    this.modalReference.close();
  }

  loadData(){
    this.actionFormGroup.reset();
    this.actionFormGroup.setValue({
      code: this.data.code ? this.data.code : "",
      codeOnDb: this.data.codeOnDb ? this.data.codeOnDb : "",
      name: this.data.name ? this.data.name : "",
      nameEn: this.data.nameEn ? this.data.nameEn : "",
      seqNum: this.data.seqNum ? this.data.seqNum : null,
      required: typeof this.data.required === "number" ? this.data.required : null,
      allowStatistic: typeof this.data.allowStatistic === "number" ? this.data.allowStatistic : null
    });
  }

  submit(id: string, data: UpdateObjFieldModel){
    this.layerListService.updateLayerFieldNameV2(id, data, this.data?.objClassCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("data_sharing-update_fields_success"));
        this.close();
        this.onUpdateSuccess.emit();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

}
