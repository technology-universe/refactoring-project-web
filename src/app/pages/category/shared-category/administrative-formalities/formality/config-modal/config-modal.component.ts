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
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'app-config-modal',
  templateUrl: './config-modal.component.html',
  styleUrls: ['./config-modal.component.scss']
})
export class ConfigModalComponent implements OnInit {

  @Output() onClick = new EventEmitter<object>();
  @ViewChild('confirmModal') modal: any;

  searchId:any;
  searchKey: string = "";
  scrollbarConfig: PerfectScrollbarConfigInterface =  {};
  showData: any = [];
  selectedObjClass: any = '';
  selectedObjClassName:string;
  listObjClass:LayerListModel[];
  disabled: boolean = true;
  formalityId:string;
  closeResult: string;
  modalReference: NgbModalRef;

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
    if (!this.searchId) this.searchId = Basic.uuidGenerator();
    else this.searchId = this.searchId + Basic.uuidGenerator();
  }
  getListObjClass(){
    this.objClassService.getList("").subscribe(rs => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjClass = result.data as LayerListModel[];
          this.showData = this.listObjClass;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
  }
  // get objClass() {
  //   return this.actionFormGroup.get('objClass');
  // }

  submit() { // update
    // let objClassId = this.actionFormGroup.get('objClass').value;
    // let newObjClass = {
    //   objClass: objClassId ? this.listObjClass.find(function(objClass){
    //     return objClass.id == objClassId;
    //   }) : {code: ''}
    // }
    let newObjClass = {
      objClass: this.selectedObjClass ? this.selectedObjClass : {code: ''}
    }
    this.admstrService.update(newObjClass, this.formalityId).subscribe(rs=>{
      const result = rs as ApiReturnModel;
      if(result.code == 0){
        this.toast.success(this.translate.instant('category-admstrproced-formality-update-success'))
        this.close();
        this.onClick.emit();
        this.disabled = true;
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
          // let findObjClass = result.data.objClass ? this.listObjClass.find(function(objClass){
          //   return objClass.code == result.data.objClass.code && objClass.subCode == result.data.objClass.subCode;
          // }) : {id: ''};
          // this.actionFormGroup.setValue({
          //   objClass: findObjClass.id
          // })
          if(result.data.objClass){
            this.selectedObjClass = this.listObjClass.find(function(objClass){
              return objClass.code == result.data.objClass.code && objClass.subCode == result.data.objClass.subCode;
              })
            this.selectedObjClassName = result.data.objClass.name;
          }else{
            this.selectedObjClass = '';
            this.selectedObjClassName = 'category-admstrproced-formality-select';
          }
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

  onClickDropdown(){
    this.searchKey = "";
    let inputElm = document.getElementById(this.searchId) as HTMLInputElement;
    inputElm.value = this.searchKey;
    this.showData = this.listObjClass;
  }
  selectedRow(item){
    this.disabled = false;
    this.selectedObjClass = item;
    this.selectedObjClassName = item.name;
  }

  onKeyUpSearch($event){
    this.searchKey = decodeURIComponent($event.search_string);
    if (this.searchKey !== ""){
      this.searchData(this.searchKey);
    }else {
      this.showData = this.listObjClass;
    }
  }

  removeAccents(str:string) {
    var AccentsMap = [
      "aàảãáạăằẳẵắặâầẩẫấậ",
      "AÀẢÃÁẠĂẰẲẴẮẶÂẦẨẪẤẬ",
      "dđ", "DĐ",
      "eèẻẽéẹêềểễếệ",
      "EÈẺẼÉẸÊỀỂỄẾỆ",
      "iìỉĩíị",
      "IÌỈĨÍỊ",
      "oòỏõóọôồổỗốộơờởỡớợ",
      "OÒỎÕÓỌÔỒỔỖỐỘƠỜỞỠỚỢ",
      "uùủũúụưừửữứự",
      "UÙỦŨÚỤƯỪỬỮỨỰ",
      "yỳỷỹýỵ",
      "YỲỶỸÝỴ"    
    ];
    for (var i=0; i<AccentsMap.length; i++) {
      var re = new RegExp('[' + AccentsMap[i].substr(1) + ']', 'g');
      var char = AccentsMap[i][0];
      str = str.replace(re, char);
    }
    return str;
  }

  searchData(key: string){
    this.showData = [];
    for (let item of this.listObjClass){
      let name = this.removeAccents(item.name) as string;
      if (name.toLowerCase().includes(this.removeAccents(key.toLowerCase()))) 
        this.showData.push(item);
    }
  }

}

