import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { AuthService } from '@app/core/services/auth/auth.service';
import { EnterpriseService } from '@app/pages/category/shared/services/enterprise.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { BusinessEntityService } from '@app/pages/category/shared/services/business-entity.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  enterpriseId: string
  enterpriseDetail: any
  listEconomic = ""
  baseEnts: any
  page: number = 5

  constructor(public authService: AuthService, public service: BusinessEntityService, public toast: ToastrService,
    public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute, 
    private _location: Location) {
    this.activatedRoute.params.subscribe(params => {
      this.enterpriseId = params.id;
    })
  }

  ngOnInit(): void {
    this.loadData()
  }

  loadData() {
    this.service.getById(this.enterpriseId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.enterpriseDetail = result.data;
        // let economicSectors = this.enterpriseDetail['economicSectors']
        // if (economicSectors.length > 0) {
        //   for (let i = 0; i < economicSectors.length; i++) {
        //     if (i == economicSectors.length - 1) {
        //       this.listEconomic = this.listEconomic + '- ' + economicSectors[i]['name']
        //     }
        //     else {
        //       this.listEconomic = this.listEconomic + '- ' + economicSectors[i]['name'] + '\n'
        //     }
        //   }
        // }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
    this.service.getBaseEntByIdBusinessEntityListPaging(null, null, null, null, this.enterpriseId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.baseEnts = result.data.content;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    })
  }

  back() {
    // this.routerService.navigate(['category/shared/9'], { queryParams: {} });
    this._location.back();
  }
  parseStyle(json: string): { textColor?: string; backgroundColor?: string } | null {
    try {
      return JSON.parse(json);
    } catch {
      return null;
    }
  }
  
}
