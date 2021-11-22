import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { CapacityManagDomesticModel, SupportedDomesticModel } from '../../../../shared/models/extended-data.model';
import { ExtendedDataService } from '../../../../shared/services/extended-data.service';

@Component({
  selector: 'create-link-data-modal',
  templateUrl: './create-link-data.component.html',
  styleUrls: ['./create-link-data.component.scss']
})
export class CreateLinkDataComponent implements OnInit {

  @Input() size: string;
  @Output() onActionSuccess = new EventEmitter<object>();

  @ViewChild('CreateLinkDataModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;
  linkCode: string = "CapacityManagDomestic";
  actionFormGroup: FormGroup;
  isCreateModal: boolean = false;
  actionType: string;

  id: string;
  data: CapacityManagDomesticModel = new CapacityManagDomesticModel;
  extendedData: SupportedDomesticModel = new SupportedDomesticModel;

  constructor(private extendedDataService: ExtendedDataService, public authService: AuthService, private layerListService: LayerListService, 
    public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'update';
    this.actionFormGroup = new FormGroup({
      year: new FormControl('', [Validators.required, Validator.NumberValidator]),
      outputYear: new FormControl('', [Validators.required, Validator.NumberValidator]),
      exportTurnover: new FormControl('', [Validators.required, Validator.NumberValidator]),
    })
  }

  ngOnInit(): void {
  }

  get year() {
    return this.actionFormGroup.get('year');
  }
  get exportTurnover() {
    return this.actionFormGroup.get('exportTurnover');
  }
  get outputYear() {
    return this.actionFormGroup.get('outputYear');
  }

  clickLink(){
    let form = this.actionFormGroup.value;
    let actionData = {
      year: parseFloat(form.year),
      exportTurnover: parseFloat(form.exportTurnover),
      outputYear: parseFloat(form.outputYear),
      code: this.extendedData.code,
      status: 1
    };    
    if (this.isCreateModal) this.create(actionData);
    else this.update(this.data.id, actionData);
  }

  open(type: string, extendedData: SupportedDomesticModel, data: CapacityManagDomesticModel) {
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
    this.actionType = type;
    this.data = data;
    this.extendedData = extendedData;
    this.checkModalType(this.actionType);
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

  checkModalType(type: string) {
    if (type === "update") this.isCreateModal = false;
    if (type === "create") this.isCreateModal = true;
    this.loadData();
  }

  loadData(){
    this.actionFormGroup.reset();
    this.actionFormGroup.setValue({
      year: this.data.year ? this.data.year : null,
      exportTurnover: this.data.exportTurnover ? this.data.exportTurnover : null,
      outputYear: this.data.outputYear ? this.data.outputYear : null,
    });
  }

  create(data){
    try {
      this.extendedDataService.createData(this.linkCode, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_create_success"));
          this.close();
          this.onActionSuccess.emit();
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

  update(id: string, data){
    try {
      this.extendedDataService.updateData(this.linkCode, id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_update_success"));
          this.close();
          this.onActionSuccess.emit();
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
}
