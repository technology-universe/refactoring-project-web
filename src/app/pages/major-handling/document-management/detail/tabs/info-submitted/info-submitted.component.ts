import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'info-submitted',
  templateUrl: './info-submitted.component.html',
  styleUrls: ['./info-submitted.component.scss']
})
export class InfoSubmittedComponent implements OnInit {
  selectedDocumentId:string='';
  actionFormGroup: FormGroup;
  applicantDetail: any;
  constructor(
    public activatedRoute: ActivatedRoute,
    private documentService: DocumentService,
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService, 

  ) {
    this.actionFormGroup = new FormGroup({
      fullName: new FormControl({value:'', disabled:true}),
      idDocType: new FormControl({value:'', disabled:true}),
      idNumber: new FormControl({value:'', disabled:true}),
      placeIssue: new FormControl({value:'', disabled:true}),
      birthDate: new FormControl({value:'', disabled:true}),
      // gender: new FormControl({value:'', disabled:true}),
      permanentAddress: new FormControl({value:'', disabled:true}),
      phoneNumber: new FormControl({value:'', disabled:true}),
      landline: new FormControl({value:'', disabled:true}),
      // email: new FormControl({ value: '', disabled: true }),
      issuedDate: new FormControl({value:'', disabled:true}),
      submissionDate: new FormControl({value:'', disabled:true}),
      
    });
    this.activatedRoute.params.subscribe(params => {
      this.selectedDocumentId = params.id;
    })
   }

  ngOnInit(): void {
    this.getApplicantID(this.selectedDocumentId);
  }
  getApplicantID(id) {
    try {
      this.documentService.getApplicantByID(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result);
          this.applicantDetail = result.data[0];
          // console.log(this.applicantDetail)

          this.actionFormGroup.setValue({
            "fullName":this.applicantDetail.fullName ?  this.applicantDetail.fullName : "",
            "idDocType":this.applicantDetail.idDocType.name ? this.applicantDetail.idDocType.name:"",
            "idNumber":this.applicantDetail.idDocNumber ? this.applicantDetail.idDocNumber :"",
            "placeIssue": this.applicantDetail.idDocIssuedBy ?this.applicantDetail.idDocIssuedBy :"",
            "birthDate": this.applicantDetail.birthday ?this.applicantDetail.birthday:"",
            // "gender":this.applicantDetail.status.name ?this.applicantDetail.status.name:"",
            "permanentAddress":this.applicantDetail.addressPermanent ?this.applicantDetail.addressPermanent:"",
            "phoneNumber":this.applicantDetail.phoneNumberMobile ?this.applicantDetail.phoneNumberMobile :"",
            "landline":this.applicantDetail.phoneNumberLandline ? this.applicantDetail.phoneNumberLandline:"",
            // "email": this.applicantDetail.completedDate ? this.applicantDetail.completedDate : "",
            "issuedDate":this.applicantDetail.idDocIssuedDate ? this.applicantDetail.idDocIssuedDate:"",
            "submissionDate": this.applicantDetail.submissionDate ? this.applicantDetail.submissionDate : "",
            
          });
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
}
