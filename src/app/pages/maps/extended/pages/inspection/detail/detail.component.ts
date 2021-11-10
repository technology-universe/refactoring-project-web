import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, NavigationEnd } from "@angular/router";
import { ExtendedManagementService } from '../../../shared/services/extended-management.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {

  constructor(private router: Router,
    private activatedRoute: ActivatedRoute,
    private extMgntService: ExtendedManagementService,
    private authService: AuthService,
    private toast: ToastrService) {
      this.activatedRoute.paramMap.subscribe(param => {
        this.enterpriseCode = param.get('code');
        this.getEnterprisesByCode(this.enterpriseCode);
        this.getExtendLayerByCode(this.layerCode, this.layerSubCode, this.enterpriseCode);
        console.log(this.extendInfoData)
      })
  }
  public layerCode: string = "Inspection";
  public layerSubCode: string = "";
  public enterpriseCode: string = "";
  public enterpriseInfo: any = {};
  public extendInfoData: any = [];
  ngOnInit(): void {
  }

  back() {
    this.router.navigate(["data-management/extended/inspection"]);
  }
  getEnterprisesByCode(code: string) {
    try {
      this.extMgntService.getBaseEntByCode(code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.enterpriseInfo = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  getExtendLayerByCode(layerCode: string, layerSubCode: string, code: string) {
    try {
      this.extMgntService.getExtendLayerByCode(layerCode, layerSubCode, code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.extendInfoData = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
}
