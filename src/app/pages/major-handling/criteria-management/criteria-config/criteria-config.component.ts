import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';

@Component({
  selector: 'app-criteria-config',
  templateUrl: './criteria-config.component.html',
  styleUrls: ['./criteria-config.component.scss']
})
export class CriteriaConfigComponent implements OnInit {
  // Các component con tạo bên trong thư mục criteria-config để dễ quản lý
  admstrProcedData: any
  constructor( private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService) { 
      this.admstrProcedData = this.routerService.getCurrentNavigation().extras.state.returnData;
      console.log(this.routerService.getCurrentNavigation().extras.state)
    }

  ngOnInit(): void {
    
  }

  back(){
    this.routerService.navigate([`major-handling/criteria-management`], {queryParams: {}});
  }

}
