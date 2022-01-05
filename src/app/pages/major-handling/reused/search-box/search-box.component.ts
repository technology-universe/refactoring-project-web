import { THIS_EXPR } from '@angular/compiler/src/output/output_ast';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { department, formOfSubm } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'search-box',
  templateUrl: './search-box.component.html',
  styleUrls: ['./search-box.component.scss'],

})
export class SearchBoxDocumentComponent implements OnInit {
  actionFormGroup: FormGroup;
  districtName: any[] = [];
  wardNames: any[] = [];
  department: department[] = [];
  selectionDistrict: string = '';;
  selectionWard: string = null;
  selectionDepartmant: string;
  selectionFromDate: string = null;
  selectionToDate: string = null;
  actTypeCode: any[] = [];
  admProcedSector: any[] = [];
  formOfSubm:formOfSubm[]=[];
  selectionEconomic:string='';
  isHidden: boolean ;
  selectionAdmstrProced:string='';
  admstrProced:any[]=[];
  validAll: boolean = false;
  validFrom = {
    require : false,
    format : false
  }
  validTo = {
    require : false,
    format : false
  }


  @Output() submitDataOut = new EventEmitter<object>();


  selectboxTitle: string = "search-widget-selectbox_title-department";

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    private documentService: DocumentService,
    public translate: TranslateService, 

    
  ) {
    this.actionFormGroup = new FormGroup({
      unit: new FormControl({value: 'Sở công thương', disabled: true}),
      sectors: new FormControl(''),
      type: new FormControl(''),
      deparmant: new FormControl(''),
      receiptNumber: new FormControl(''),
      fromDate: new FormControl(''),
      district: new FormControl(''),
      ward: new FormControl(''),
      namePersonSubmit: new FormControl(''),
      organization: new FormControl(''),
      typeSubmit: new FormControl(''),
      toDate: new FormControl(''),
      admstrProced:new FormControl('')
    });
  }

  ngOnInit(): void {
    this.loadListDistrict();
    this.getListDepartment();
    this.getListObjType();
    this.getListAdmPrcedSector();
    this.getListFormOfSub();

  }
  ngDoCheck() {
    let form = this.actionFormGroup.value;

    if ( moment(form.fromDate, 'YYYY-MM-DD', true).isValid()) {
      this.validFrom.format = false;
    }

    if ( moment(form.toDate, 'YYYY-MM-DD', true).isValid()) {
      this.validTo.format = false;
    }
    if (form.fromDate == '' && form.toDate == '' || form.fromDate != '' && form.toDate != '') {
      this.validTo.require = false;
      this.validFrom.require = false;
    }
    if (form.fromDate <= form.toDate) {
      this.validAll = false;
    }
  }
  onModelChangeForm($event) {
    if ( !moment($event, 'YYYY-MM-DD', true).isValid()) {
      this.validFrom.format = true;
    }
    if ( $event =='') {
      this.validFrom.format = false;
    }
  }
  onModelChangeTo($event) {
    if ( !moment($event, 'YYYY-MM-DD', true).isValid()) {
      this.validTo.format = true;
    }
    if ( $event =='') {
      this.validTo.format = false;
    }
  }
  get unit() {
    return this.actionFormGroup.get('unit');
  }
  get sectors() {
    return this.actionFormGroup.get('sectors');
  }
  get type() {
    return this.actionFormGroup.get('type');
  }
  get organization() {
    return this.actionFormGroup.get('organization');
  }
  get toDate() {
    return this.actionFormGroup.get('toDate');
  }
  get typeSubmit() {
    return this.actionFormGroup.get('typeSubmit');
  }
  // get deparmant() {
  //   return this.actionFormGroup.get('deparmant');
  // }
  get receiptNumber() {
    return this.actionFormGroup.get('receiptNumber');
  }
  get fromDate() {
    return this.actionFormGroup.get('fromDate');
  }
  get district() {
    return this.actionFormGroup.get('district');
  }
  get ward() {
    return this.actionFormGroup.get('ward');
  }
  get namePersonSubmit() {
    return this.actionFormGroup.get('namePersonSubmit');
  }
  getListObjType() {
    try {
      this.documentService.getListObjType().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.actTypeCode = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  getListFormOfSub() {
    try {
      this.documentService.getFormOfSubm().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
            // console.log(result)
            this.formOfSubm =result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  clickLink() {
    let form = this.actionFormGroup.value;
    // console.log(form)
    if (form.fromDate != '' && form.toDate == '') {
      this.validTo.require = true;
      return
    }
    if (form.fromDate == '' && form.toDate != '') {
      this.validFrom.require = true;
      return
    }
    if (form.fromDate != '' && form.toDate != '') {
      if (!moment(form.fromDate, 'YYYY-MM-DD', true).isValid()) {
        this.validFrom.format = true;
        return
      }
      if (!moment(form.toDate, 'YYYY-MM-DD',true).isValid()) {
        this.validTo.format = true;
        return
      }
      if (form.fromDate > form.toDate) {
        this.validAll = true;
        return
      }
    }
    form.deparmant = this.selectionDepartmant;
    console.log(form)
    this.submitDataOut.emit(form);
  }
  getListDepartment() {
    try {
      this.documentService.getListDepartment().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let newArr = result.data;
          let dataNull = {
            name: "--- Chọn phòng ban ---",
            code: ""
          }
          newArr.unshift(dataNull);
          this.department = newArr;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  loadListDistrict() {
    try {
      this.documentService.getListDistrict("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.districtName = result.data;
          // console.log(this.districtName)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  onChangeDistrict(event) {
    this.selectionDistrict = event.target.value;
    this.selectionWard = null;
    this.wardNames = [];
    if (this.selectionDistrict == 'null') {
      this.selectionDistrict = null;
    }
    if (this.selectionDistrict != null && this.selectionDistrict != '') {
      try {
        this.documentService.getListWardOfDistrictCode(this.selectionDistrict).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.wardNames = result.data;
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          if(error.statusText && error.statusText =="Unknown Error"){
            this.toast.error(this.translate.instant("globle_system_error"))
          }
          else this.toast.error(error.statusText);
          
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }
  }

  getListAdmPrcedSector() {
    try {
      this.documentService.getListAdmProcedSector().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result.data);
          this.admProcedSector = result.data;
          // this.wardNames = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  onChangeWard(event) {
    this.selectionWard = event.target.value;
    // console.log(this.selectionWard)
    if (this.selectionWard == 'null') {
      this.selectionWard = null;
    }
  }
  // onChangeFormObSubm(e){

  // }
  onChangeDepartment($event) {

    this.selectionDepartmant = $event.data.code;

  }
  selectEconomic($event){
    // console.log($event)
    this.selectionEconomic = $event.target.value;
    // console.log(this.selectionEconomic)
    if(this.selectionEconomic != ''){
      this.getAdmstrProced(this.selectionEconomic);

    }
  }
  getAdmstrProced(admstrProcedSectorId){
    try {
      this.documentService.getAdmstrProced(admstrProcedSectorId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.admstrProced = result.data;
          // console.log(result.data)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
}
