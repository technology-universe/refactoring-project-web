import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { PermissionService } from '../../shared/services/permission.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { PermissionObjectModel } from '../../shared/models/permission.model';

@Component({
  selector: 'create-permission-obj',
  templateUrl: './create-permission-obj.component.html',
  styleUrls: ['./create-permission-obj.component.scss']
})
export class CreatePermissionObjComponent implements OnInit {
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('permissionObjModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;

  permissionObjId: string;
  permissionObjData: PermissionObjectModel = this.permService.PO_sampleData;

  constructor(private permService: PermissionService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TypeValidator]),
      type: new FormControl('', [Validators.required, Validator.TypeValidator]),
    })
  }

  ngOnInit(): void {
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get type() {
    return this.actionFormGroup.get('type');
  }

  clickLink(){
    let form = this.actionFormGroup.value;
    form.id = this.permissionObjId;
    let returnData = {
      action: this.actionType,
      form: form
    }
    this.onClick.emit(returnData);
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
    this.actionType = data.action;
    this.permissionObjId = data.id;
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
      this.actionFormGroup.setValue({
        name: "",
        type: ""
      })
    }
    else if (this.actionType == "update" && this.permissionObjId) {
      //if edit call load data
      this.isCreateModal = false;
      try {
        this.permService.PO_detail(this.permissionObjId).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.permissionObjData = result.data as PermissionObjectModel;
            this.actionFormGroup.setValue({
              name: this.permissionObjData.name,
              type: this.permissionObjData.type ? this.permissionObjData.type : ""
            })
          } else {
            this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }
  }
}
