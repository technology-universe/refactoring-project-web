import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { CertificateExampleService } from '../../shared/services/certificate-example.service';

@Component({
  selector: 'app-create-certificate-sample',
  templateUrl: './create-certificate-sample.component.html',
  styleUrls: ['./create-certificate-sample.component.scss']
})
export class CreateCertificateSampleComponent implements OnInit {
  admstrProced:any[]=[];
  admProcedSector:any[]=[];

  layer:any[]=[];
  isDisabledSubmitImport:boolean=false
  selectionEconomic:string;

  objClassCode:string;
  objClassSubCode:string;
  admstrProcedId :string;
  decription:string;
  name:string;
  code:string;
  fileUpload:any

  selectboxTitleAdmstrProced:string='search-widget-selectbox-title-admstrProced'
  selectboxTitleAdmProcedSector:string='search-widget-selectbox-title-economic-sectors'
  selectboxTitleLayer:string="search-widget-selectbox_title";
  constructor(
    private router: Router,
    private certificateService : CertificateExampleService,
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,

  ) { }

  ngOnInit(): void {
    this.getListAdmPrcedSector();
    this.getListLayer();
  }
  getListLayer() {
    try {
      this.certificateService.getListLayer("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layer = result.data;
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
  getListAdmPrcedSector() {
    try {
      this.certificateService.getListAdmProcedSector().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.admProcedSector = result.data;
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
  selectEconomic($event){
    this.selectionEconomic = $event.data.id;
    if(this.selectionEconomic != ''){
      this.getAdmstrProced(this.selectionEconomic);
    }
  }
  getAdmstrProced(admstrProcedSectorId){
    try {
      this.certificateService.getAdmstrProced(admstrProcedSectorId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.admstrProced = result.data;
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

  onSelectlayer($event){
    this.objClassCode = $event.data.code;
    this.objClassSubCode = $event.data.subCode ? $event.data.subCode : '';
  }
  onSelectadmstrProcedId($event){
    this.admstrProcedId = $event.data.id;
  }
  onSubmit(){
    // let data={
    //   File: this.fileUpload,
    //   Code: this.code,
    //   Name: this.name,
    //   Decription: this.decription,
    //   AdmstrProcedId: this.admstrProcedId,
    //   ObjClassCode: this.objClassCode,
    //   ObjClasSubCode: this.objClassSubCode,
    // }
    const formData = new FormData();
    formData.append('File', this.fileUpload);
    formData.append('Code', this.code);
    formData.append('Name', this.name);
    formData.append('Decription', this.decription);
    formData.append('AdmstrProcedId', this.admstrProcedId);
    formData.append('ObjClassCode', this.objClassCode);
    formData.append('ObjClasSubCode', this.objClassSubCode);
    this.submitCreateCertificate(formData)
    // console.log(data)
  }
  submitCreateCertificate(formData){
    try {
      this.certificateService.submitCreateCertificate(formData).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(result.message);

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
  back() {
    this.router.navigate(['major-handling/certificate-management'])
  }
  disabled(){
    if(!this.objClassCode){
      return true
    }
    if(!this.admstrProcedId){
      return true
    }
    if(!this.name){
      return true
    }
    if(!this.code){
      return true
    }
    if(!this.fileUpload){
      return true
    }
    return false
  }
  onFileSelected($event) {

    if (this.fileUpload) this.fileUpload = null;

    this.fileUpload = $event.target.files[0];
    if (this.fileUpload.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      this.isDisabledSubmitImport = false;
      var fileName = this.fileUpload.name;
      var nextSibling = $event.target.nextElementSibling;
      nextSibling.innerText = fileName;
    }
    else {
      this.toast.error(this.translate.instant("certificate-sample-create_invalid_file"));
      this.isDisabledSubmitImport = true;
    }
  }
  changeCode(e){
    // console.log(e)
  }
  changeName(e){
    // console.log(e)
  }
  changeDecription(e){
    // console.log(e)
  }
}
