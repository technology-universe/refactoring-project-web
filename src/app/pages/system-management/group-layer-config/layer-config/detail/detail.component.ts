import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { LayerListModel } from '@app/shared/models/layerlist.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import {Location} from '@angular/common'
import { type } from 'os';
export let browserRefresh = false;

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})

export class DetailComponent implements OnInit {
  layerDetail : LayerListModel;
  @Input() layerId: string;
  @Output() backHandle = new EventEmitter<any>();
  subscription: Subscription;
  constructor(public authService: AuthService,
    private location: Location, 
    public service: LayerListService, 
    public toast: ToastrService,
    public translate: TranslateService,
    private routerService: Router, 
    public activatedRoute: ActivatedRoute) {
    
  }

  ngOnInit(): void {
    this.loadData();
  }
  loadData() {
    this.service.getLayerById(this.layerId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.layerDetail = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }


  back() {
    this.backHandle.emit('back');
  }
}
