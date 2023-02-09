import { Component, OnInit,Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { RoleModel } from "@shared/models/auth.model";
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '@app/core/services/auth/auth.service';
import { NavigationEnd, Router } from '@angular/router';
import { LgspService } from '@app/pages/system-management/shared/services/lgsp.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LayerListModel } from '@app/shared/models/layerlist.model';
import { AdmstrProcedService } from '@app/pages/category/shared/services/admstr-proced.service';

@Component({
  selector: 'app-config-modal',
  templateUrl: './config-modal.component.html',
  styleUrls: ['./config-modal.component.scss']
})
export class ConfigModalComponent implements OnInit {

  @Output() onClick = new EventEmitter<object>();
  @ViewChild('confirmModal') modal: any;

  listObjClass:LayerListModel[];
  formalityId:string;
  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;
  //form
  actionFormGroup: FormGroup;

  constructor(
    public authService: AuthService,
    private modalService: NgbModal, 
    public toast: ToastrService, 
    public translate: TranslateService,
    public objClassService: LayerListService,
    private admstrService: AdmstrProcedService) { }

  ngOnInit(): void {
    this.getListObjClass();
    this.actionFormGroup = new FormGroup({   
        objClass: new FormControl('', [Validators.required]),
      });
  }
  getListObjClass(){
    this.objClassService.getList("").subscribe(rs => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjClass = result.data as LayerListModel[];
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
  }
  get objClass() {
    return this.actionFormGroup.get('objClass');
  }

  submit() { // update
    let objClassId = this.actionFormGroup.get('objClass').value;
    let newObjClass = {
      objClass: objClassId ? this.listObjClass.find(function(objClass){
        return objClass.id == objClassId;
      }) : {code:''}
    }
    this.admstrService.update(newObjClass, this.formalityId).subscribe(rs=>{
      const result = rs as ApiReturnModel;
      if(result.code == 0){
        this.toast.success(this.translate.instant('category-admstrproced-formality-update-success'))
        this.close();
        this.onClick.emit();
      }else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  open(id:string) {
    this.formalityId = id;
    this.getFormality(id);
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      size: 'md'
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  getFormality(id:string){
    this.admstrService.detail(id).subscribe(data => {
        let result = data as ApiReturnModel;
        if(result.code == 0){
          let findObjClass = result.data.objClass ? this.listObjClass.find(function(objClass){
            return objClass.code == result.data.objClass.code && objClass.subCode == result.data.objClass.subCode;
          }) : {id: ''};
          this.actionFormGroup.setValue({
            objClass: findObjClass.id
          })
        }    
        else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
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

}

