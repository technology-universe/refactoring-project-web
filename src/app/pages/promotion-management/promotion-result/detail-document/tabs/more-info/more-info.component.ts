import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DocumentService } from '@app/pages/promotion-management/shared/services/document.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup } from '@angular/forms';


@Component({
  selector: 'tab-more-info',
  templateUrl: './more-info.component.html',
  styleUrls: ['./more-info.component.scss']
})
export class MoreInfoComponent implements OnInit {
  @Input() receiptNumber: any;
  data: any;
  actionFormGroup: FormGroup;


  constructor(
    public activatedRoute: ActivatedRoute,
    public authService: AuthService,
    public toast: ToastrService,
    private documentService: DocumentService,
    public translate: TranslateService,
    private fb: FormBuilder
  ) {
    this.actionFormGroup = this.fb.group({
      fullName: [''],
      code: [''],
      product: [''],
      totalValue: [''],
      bussinessMans: [''],
      contactPerson: [''],
      productQuantity: [''],
      structure: [''],
      promotionName: [''],
      contactPersonNumber: [''],
      promotionMethod: [''],
      details: [''],
      registerNumber: [''],
      customer: [''],
      taxCode: ['']
    });
   }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.receiptNumber && changes.receiptNumber.currentValue) {
      this.getPromotionDetailByCode(this.receiptNumber);
    }
  }

  getPromotionDetailByCode(code) {
    this.documentService.getPromotionDetailByCode(code).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
      this.data = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
}
