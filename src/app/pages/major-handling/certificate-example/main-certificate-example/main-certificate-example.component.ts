import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { CertificateService } from '../../shared/services/certificate.service';
import { ModelImportExcelComponent } from '../model-import-excel/model-import-excel.component';

@Component({
  selector: 'app-main-certificate-example',
  templateUrl: './main-certificate-example.component.html',
  styleUrls: ['./main-certificate-example.component.scss']
})
export class MainCertificateExampleComponent implements OnInit {
  objectData = [];
  page: number = 1;
  pageSize: number = 8;

  dataTable = [];
  allDataTable = [];
  dataTableFilter = [];
  filterData = [];
  collectionSize = 0;
  newData: any[] = [];

  layerFields: any[] = [];
  searchKey:string=''
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(ModelImportExcelComponent) model : ModelImportExcelComponent
  constructor(
    private certificateService : CertificateService,
    public authService: AuthService,
    public toast: ToastrService,
    public router: Router,
    public translate: TranslateService,

  ) { }

  ngOnInit(): void {
    this.loadSampleCertificate()
  }
  loadSampleCertificate() {
    try {
      this.certificateService.getListCertificates().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          
            console.log(result.data)
            this.allDataTable = result.data;
            this.getData();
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

  getData() {
    this.objectData = ["code","fileName","fileURL","decription"];
    this.dataTable = [];
    this.dataTableFilter = []
    this.newData = []

    if (this.allDataTable.length > 0) {
      // const valueToRemove = ["shape", "objectId", "status", "id"];
      const dateFormat = ["statusUpdAt", "updatedAt", "createdAt", "certExpDate", "certIssuedDate", "certExpDate", "certIssuedDate", "time", "endingDate", "startingDate", "startingDate"]
      // for (let a = 0; a < valueToRemove.length; a++) {
      //   this.layerFields = this.layerFields.filter(item => item.code.toLowerCase() !== valueToRemove[a].toLowerCase());
      // }
      // this.layerFields.forEach(item => this.objectData.push(item.name));
      // debugger
      for (let i = 0; i < this.allDataTable.length; i++) {
        let objectData = Object.keys(this.allDataTable[i]);
        let _dataDetail = {}
        for (let key of objectData) {
          let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
          const obj = this.allDataTable[i][key];
          let a = dateFormat.filter(item => item == key)
          if (a.length > 0) {
            this.allDataTable[i][key] = this.FormatDateToDDMMYYY(this.allDataTable[i][key])
          }
          if (obj instanceof Object) {
            this.allDataTable[i][key] = obj.name;
          }


          if (b.length == 0) {
            _dataDetail[key] = this.allDataTable[i][key];

          }
          if (b.length > 0) {
            _dataDetail[b[0].name] = this.allDataTable[i][key];

          }
        }
        this.newData.push(_dataDetail);
      }
      this.dataTableFilter = this.newData;
    }

    this.changePage();

  }
  changePage() {
    this.collectionSize = this.dataTableFilter.length;
    this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
      .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  }

  FormatDateToDDMMYYY(date) {
    let newDate = "";
    let spliTime = date.split(" ");

    let arr = spliTime[0].split("-");
    newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
    return newDate
  }
  search($event) {
    this.page = 1;
    let a = $event;
    let sear = a.trim().toLowerCase();
    if (a == '') {
      this.dataTableFilter = this.newData;
    }
    else {
      this.filterData = this.newData.filter(x => {
        let row = x;
        for (let key of this.objectData) {
          let cell = row[key];
          if (cell != null) {
            let cell = row[key].toString().toLowerCase()
            if (cell.includes(sear)) {
              return row
            }
          }
        }
      });
      this.dataTableFilter = this.filterData;
    }
    this.changePage();

    // this.searchKey = $event;

    // this.loadData(this.layerCodeChild, this.layerSubCodeChild, this.businessCode, this.searchKey);

  }
  createCertificate(){
    this.router.navigate(['major-handling/certificate-management/create'])
  }
  openModal(){
    this.model.open('certificate-sample-import-excel-title','certificate-sample-import-excel-title','certificate-sample-import-excel-sub-title')
  }
  submitImport(e){

  }
}
