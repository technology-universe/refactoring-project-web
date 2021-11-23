import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { CriteriaConfigService } from '../../../shared/services/criteria-config.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ObjTypeModel, CriteriaModel, CreateObjTypeModel, UpdateObjTypeModel } from '../../../shared/models/criteria-config.model';
import { LayerListModel } from '@shared/models/layerlist.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'create-obj-type',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

  @Output() onActionCompleted = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('actionObjTypeModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;

  objClass: LayerListModel;
  criteria: CriteriaModel;

  objTypeId: string;
  objTypeData: ObjTypeModel = this.criteriaConfigService.sampleObjType;

  constructor(public authService: AuthService, private criteriaConfigService: CriteriaConfigService, public toast: ToastrService, 
    public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      code: new FormControl('', [Validators.required, Validator.CodeValidator, Validators.maxLength(30)]),
    })
  }

  ngOnInit(): void {
    
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get code() {
    return this.actionFormGroup.get('code');
  }

  clickLink(){
    let form = this.actionFormGroup.value;
    if (this.isCreateModal) {
      let objClassType = this.criteria.apiURL.replace("{MainApiURL}/ObjType/byObjClass/", "");
      let data = {
        code: form.code,
        name: Basic.trimAndRemoveDoubleSpace(form.name),
        objClass: objClassType
      } as CreateObjTypeModel;
      this.create(data);
    } else {
      let data = {
        name: Basic.trimAndRemoveDoubleSpace(form.name)
      } as UpdateObjTypeModel;
      this.update(this.objTypeId, data);
    }
  }

  open(data) {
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
    this.objClass = data.objClass;
    this.criteria = data.creteria;
    this.actionType = data.action;
    this.objTypeId = data.id;
    this.checkActionType();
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

  checkActionType(){
    if (this.actionType == "create") {
      this.isCreateModal = true;
      this.actionFormGroup.reset();
    }
    else if (this.actionType == "update" && this.objTypeId) {
      //if edit call load data
      this.isCreateModal = false;
      this.getDetail(this.objTypeId);
    }
  }

  getDetail(id: string){
    try {
      this.criteriaConfigService.getObjTypeDetail(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objTypeData = result.data as ObjTypeModel;
          this.actionFormGroup.setValue({
            name: this.objTypeData.name,
            code: this.objTypeData.code
          })
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  create(data: CreateObjTypeModel){
    try {
      this.criteriaConfigService.createObjType(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("criteria_config-objtype_create_success"));
          this.onActionCompleted.emit();
          this.close();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  update(id: string, data: UpdateObjTypeModel){
    try {
      this.criteriaConfigService.updateObjType(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("criteria_config-objtype_update_success"));
          this.onActionCompleted.emit();
          this.close();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  forceUppercaseConditionally(formControlName, event) {
    this.actionFormGroup.get(formControlName).setValue(event.target.value.toUpperCase()); 
  }
}
