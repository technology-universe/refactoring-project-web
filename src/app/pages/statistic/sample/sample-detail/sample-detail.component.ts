import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel } from '@app/shared/models/global.model';

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { SampleSaveModalComponent } from '../sample-save-modal/sample-save-modal.component';

@Component({
  selector: 'sample-detail',
  templateUrl: './sample-detail.component.html',
  styleUrls: ['./sample-detail.component.scss']
})
export class SampleDetailComponent implements OnInit {
  dataTable = [];
  allDataTable = [];
  dataTableFilter = [];
  filterData = [];
  // dataExample = dataExample3;

  boolen = false;
  objectData = [];
  page: number = 1;
  pageSize: number = 7;
  collectionSize: number;

  // search
  searchKey: string = "";
  // sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  scrollbarBody: PerfectScrollbarConfigInterface = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(SampleSaveModalComponent) saveModal;

  constructor(
    private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService,
    private authService: AuthService,

  ) { }

  public ngOnInit() {
    this.getListSample();

    // this.changePage();


  }
  openModal(code, name) {
    this.saveModal.open(code, name);
  }
  getListSample() {
    try {
      this.reported.getListSample().subscribe((res: ApiReturnModel) => {
        if (res.code == 0) {
          this.allDataTable = res.data;
          this.dataTableFilter = res.data;
          this.collectionSize = this.allDataTable.length;
          this.changePage();
          console.log(this.allDataTable);
        }
        else {
          if (!this.authService.checkInvalidResponse(res)) this.toast.error(res.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    }
    catch (error) {
      this.toast.error(error.statusText);
    }
  }

  saveModalSample(e) {
    console.log(e)
    try {
      this.reported.getReportSample(e).subscribe(res => {
        console.log(res)
        // var file = new File([res], 'excel.xlsx', { type: res.type });
        // const url = window.URL.createObjectURL(file);
        // // window.open(url);

        // var link = document.createElement('a');
        // link.href = url;
        // link.download = "ankhin";

        // link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));


        // setTimeout(() => {
        //   // debugger
        //   window.URL.revokeObjectURL(url);
        //   link.remove();

        // }, 100
        // )
      });
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  detailSample(e) {
    try {
      this.reported.getSampleByID(e).subscribe(res => {

        console.log(res)
        // var file = new File([res], { type: res.type });
        // const url = window.URL.createObjectURL(file);
        // // window.open(url);

        // var link = document.createElement('a');
        // link.href = url;
        // link.download = 'an';

        // link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));


        // setTimeout(() => {
        //   // debugger
        //   window.URL.revokeObjectURL(url);
        //   link.remove();

        // }, 100
        // )
      });
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  changePage() {
    this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
      .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  }

  search(event) {
    let a = event.search_string;
    let sear = a.trim().toLowerCase();
    console.log(a);
    if (a == '') {
      this.dataTableFilter = this.allDataTable;
    }
    else {
      this.filterData = this.allDataTable.filter(x => {
        let nameLower = x.name.toLowerCase();
        if (nameLower.includes(sear)) {
          return x
        }
      });
      this.dataTableFilter = this.filterData;
    }
    this.changePage();
  }
}
