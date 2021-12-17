import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ViewRecordComponent } from '../reused/view-record/view-record.component';
import { ServiceDigitizedRecordsService } from '../share/service/service-digitized-records.service';

@Component({
  selector: 'app-detail-records',
  templateUrl: './detail-records.component.html',
  styleUrls: ['./detail-records.component.scss']
})
export class DetailRecordsComponent implements OnInit {

  id: string;
  totalDocs: number = 5;

  page: number = 1;
  pageSize: number = 8;

  searchKey: string = "";

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  selectboxTitle: string = "search-widget-selectbox_title-department";
  @ViewChild(ViewRecordComponent) modal: ViewRecordComponent;

  listData: any;
  objectData: any;
  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    private service: ServiceDigitizedRecordsService,
    public translate: TranslateService,
    public routerService: Router,
    public router: ActivatedRoute
  ) {
    this.router.params.subscribe(data => {
      this.id = data.id;
    })
  }

  ngOnInit(): void {
    this.loadData();
  }
  changePage($event) {
    this.page = $event as number;
    // this.changeIndex();
    // this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);
  }
  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    // this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);
  }


  loadData() {
    try {
      this.service.getData().subscribe(rs => {
        console.log(rs)
        this.objectData = Object.keys(rs[0])
        this.listData = rs
        // let result = rs as ApiReturnModel;
        // if (result.code == 0) {

        // } else {
        //   if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        // }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  back() {
    this.routerService.navigate(['/digitized-records'])
  }
  viewFile(row) {
    this.modal.open(row);
  }
}
