import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Basic } from '@app/core/lib/basic';
import { Validator } from '@app/core/lib/validator';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjTypeModel } from '@app/shared/models/layerlist.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { CriteriaModel } from '../../shared/models/bp.model';
import { BPService } from '../../shared/services/bp.service';

@Component({
  selector: 'create-criteria',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  @Output() onActionCompleted = new EventEmitter<object>();
  @Input() size: string;
  @ViewChild('criteriaModal') modal: any;
  
  closeResult: string;
  modalReference: NgbModalRef;
  actionType: string;
  isCreateModal: boolean = true;
  actionFormGroup: FormGroup;
  criteriaData: CriteriaModel
  procedSectorId: any;
  criteriaId: string
  parentCriteria: CriteriaModel;
  listAppraisalType: ObjTypeModel

  constructor(public authService: AuthService, private modalService: NgbModal, public toast: ToastrService,
    public translate: TranslateService,
    private bpService: BPService) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';

    
    this.getAppraisalType()
    
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      appraisalType: new FormControl('', [Validators.required])
    })
  }

  ngOnInit(): void {
  }

  get name() {
    return this.actionFormGroup.get('name');
  }

  get appraisalType() {
    return this.actionFormGroup.get('appraisalType');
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

    this.procedSectorId = data.procedSectorId;
    this.actionType = data.actionType;
    this.criteriaId = data.id
    this.parentCriteria = data.parentCriteria;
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

  checkActionType(){
    if (this.actionType == "create") {
      this.isCreateModal = true;
      this.actionFormGroup.reset();
    }
    else if (this.actionType == "update") {
      this.isCreateModal = false;
      this.getDetail(this.criteriaId);
    }
  }

  getDetail(id: string){
    try {
      this.bpService.readCriteria(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.criteriaData = result.data as CriteriaModel;
          this.actionFormGroup.setValue({
            name: this.criteriaData.name,
            appraisalType: this.criteriaData.appraisalType.code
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

  clickLink(){
    let form = this.actionFormGroup.value;
    if (this.isCreateModal) {
      let data = {
        name: Basic.trimAndRemoveDoubleSpace(form.name),
        appraisalType: {
          code: form.appraisalType,
        },
        admstrProcedSector: {
          id: this.procedSectorId
        },
        parent: this.parentCriteria
      } as CriteriaModel;
      this.create(data);
    } else {
      let data = {
        name: Basic.trimAndRemoveDoubleSpace(form.name),
        appraisalType: {
          code: form.appraisalType,
        },
      } as CriteriaModel;
      this.update(this.criteriaId, data);
    }
  }

  create(data: CriteriaModel){
    try {
      this.bpService.createCriteria(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("busi-proc-criteria-create-success"));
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

  update(id: string, data: CriteriaModel){
    try {
      this.bpService.updateCriteria(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("busi-proc-criteria-update-success"));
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

  getAppraisalType() {
    try {
      this.bpService.readObjType("PBAppraisalType").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listAppraisalType = result.data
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

  close(){
    this.modalReference.close();
  }
}
