import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { SampleSaveModalComponent } from '../sample-save-modal/sample-save-modal.component';
import { ViewSampleComponent } from '../view-sample/view-sample.component';
import { ManagementFileReport } from '../../shared/sharemodles/models';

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
  groupedData: { [key: string]: ManagementFileReport[] } = {};
  expandedGroups: { [key: string]: boolean } = {};
  hasGroupedData: boolean = false;
  boolen = false;
  objectData = ["name","decription"];
  page: number = 1;
  pageSize: number = 10;
  collectionSize: number;
  size = 'lg';
  src: any;
  searchKey: string = "";
  sort: string = "desc";
  sortBy: string = "createdAt";
  typeCode: string = 'EGOV';
  editingCell: { groupKey: string; rowIndex: number; field: string } | null = null; 
  editedValue: string = ''; 
  isExpanded = false;
  showMore = false;
  hasOverflow = false; 

  scrollbarBody: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(SampleSaveModalComponent) saveModal;
  @ViewChild(ViewSampleComponent) ViewSampleModal;
  @ViewChild('descriptionText', { static: false }) descriptionText!: ElementRef<HTMLSpanElement>;



  constructor(
    private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService,
    private authService: AuthService,
    public translate: TranslateService,
    private cdr: ChangeDetectorRef

  ) { }

  public ngOnInit() {
    this.getListSample(this.typeCode);

  }
  ngAfterViewInit() {
    this.checkOverflow();
  }

  checkOverflow() {
    const checkElement = () => {
      if (this.descriptionText?.nativeElement) {
        const element = this.descriptionText.nativeElement;
        if (!this.isExpanded) {
          this.hasOverflow = element.scrollHeight > element.clientHeight;
        }
        this.showMore = this.hasOverflow;
        this.cdr.detectChanges();
      } else {
        setTimeout(checkElement, 100);
      }
    };
    setTimeout(checkElement, 0);
  }

  toggleExpand() {
    this.isExpanded = !this.isExpanded;
  }
  openModal(code, name, requiredColumn) {
    this.saveModal.open(code, name, requiredColumn);
  }
  initializeExpandedGroups() {
    Object.keys(this.groupedData).forEach(key => {
      this.expandedGroups[key] = false; 
    });
  }

  toggleGroup(baseName: string) {
    this.expandedGroups[baseName] = !this.expandedGroups[baseName];
  }
  getListSample(typeCode: string) {
    this.reported.getListSample(typeCode).subscribe((res: ApiReturnModel) => {
      if (res.code == 0) {
        this.allDataTable = res.data;
        this.dataTableFilter = res.data;
        this.groupedData = this.allDataTable.reduce((acc, current) => {
          const baseName = current.baseName;
          if (!acc[baseName]) {
            acc[baseName] = [];
          }
          acc[baseName].push(current);
          return acc;
        }, {});
        this.hasGroupedData = Object.keys(this.groupedData).length > 0;
        this.collectionSize = Object.values(this.groupedData).reduce((sum, group) => sum + group.length, 0);
        this.initializeExpandedGroups();
        this.changePage();
      }
      else {
        if (!this.authService.checkInvalidResponse(res)) this.toast.error(res.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  startEditing(groupKey: string, rowIndex: number, field: string, currentValue: string | null | undefined) {
    this.editingCell = { groupKey, rowIndex, field };
    this.editedValue = currentValue ?? ''; 
  }

  saveEdit(groupKey: string, rowIndex: number, field: string, row: any) {
    if (this.editedValue === (row[field] ?? '')) {
      this.editingCell = null;
      return;
    }
  
    const oldValue = row[field];
    row[field] = this.editedValue;
  
    const updateData = {
      [field]: this.editedValue
    };
  
    this.reported.updateReport(row.id, updateData).subscribe(
      (rs: ApiReturnModel) => {
        if (rs.code === 0) {
          this.toast.success(this.translate.instant("global_update_success"));
          this.editingCell = null;
        } else {
          if (!this.authService.checkInvalidResponse(rs)) {
            this.toast.error(rs.message);
          }
          row[field] = oldValue;
        }
      },
      (error) => {
        this.toast.error(error.message || this.translate.instant("global_update_failed"));
        row[field] = oldValue;
      }
    );
  }

  cancelEdit() {
    this.editingCell = null;
    this.editedValue = '';
  }
  detailSample(data) {
    this.ViewSampleModal.open(data);
  }
  changePage() {
    this.collectionSize = this.dataTableFilter.length;
    this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
      .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  }

  search(event) {
    this.page = 1;
    let a = decodeURI(event.search_string);
    let sear = a.trim().toLowerCase();
  
    if (a === '') {
      this.dataTableFilter = this.allDataTable;
    } else {
      this.filterData = this.allDataTable.filter(row => {
        for (let key of this.objectData) {
          let cell = row[key];
          if (cell != null) {
            let cellStr = cell.toString().toLowerCase();
            if (cellStr.includes(sear)) {
              return true; 
            }
          }
        }
        return false; 
      });
      this.dataTableFilter = this.filterData;
    }
  
    this.groupedData = this.dataTableFilter.reduce((acc, current) => {
      const baseName = current.baseName;
      if (!acc[baseName]) {
        acc[baseName] = [];
      }
      acc[baseName].push(current);
      return acc;
    }, {});
    this.hasGroupedData = Object.keys(this.groupedData).length > 0;
    this.collectionSize = Object.values(this.groupedData).reduce((sum, group) => sum + group.length, 0);
    this.initializeExpandedGroups();
    this.changePage();
  }
  handleChangeTab($event) {
    this.page = 1;
    this.typeCode = $event.nextId;
    this.searchKey = ''; 
    this.editingCell = null; 
    this.editedValue = '';
    this.getListSample(this.typeCode);
  }
}
