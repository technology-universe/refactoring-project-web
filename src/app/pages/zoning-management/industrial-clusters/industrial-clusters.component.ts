import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { ProdEqptPetrolService } from '@app/pages/category/shared/services/prod-eqpt-petrol.service';
import { ProdEqptPetrolModel } from '@app/pages/category/shared/models/pro-eqpt-petrol.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { StageModel } from '../shared/models/stage.model';
import { IndustrialClustersModel } from '../shared/models/industrial-clusters.model';
import { IndustrialClustersService } from '@app/pages/zoning-management/shared/services/industrial-clusters.service';
import { BooleanLiteral } from 'typescript';

@Component({
  selector: 'industrial-clusters',
  templateUrl: './industrial-clusters.component.html',
  styleUrls: ['./industrial-clusters.component.scss']
})
export class IndustrialClustersComponent implements OnInit {

  /********************************
      **Component hiển thị giao diện**
      **popup giao diện quản lý dạng danh sách cho phân hệ quy hoạch*****
      ********************************/

  @Input() checkLoad: BooleanLiteral;
  @Output() onClose = new EventEmitter<object>();

  allProdEqptPetrol: ProdEqptPetrolModel[] = [];
  listIndustrialClusters: IndustrialClustersModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = '';
  sortOrder: string = 'asc';

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  isHidden: boolean = true;

  //#region target attribute
  actionFormGroup: FormGroup;

  //#endregion

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  //select
  //industrialDetail: 

  constructor(private router: Router, private prodEqptPetrolService: ProdEqptPetrolService, public toast: ToastrService,
    private routerService: Router, public translate: TranslateService, public stageService: StageService,
    private industrialClustersService: IndustrialClustersService) { }

  ngOnInit(): void {
    //this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    this.actionFormGroup = new FormGroup({
      id: new FormControl(''),
      //code: new FormControl('', [Validators.required]),
      stageCode: new FormControl('', [Validators.required]),
      attachedFile: new FormControl(''),
      numOfNewIndClt: new FormControl(''),
      accOfIndClt: new FormControl(''),
      accOfIndCltLandArea: new FormControl(''),
      fillRate: new FormControl(''),
      priIndustry: new FormControl(''),
      maxArea: new FormControl(''),
      maxAreaAftExp: new FormControl(''),
      numOfNewIndCltExp: new FormControl(''),
      numOfUpgIndClt: new FormControl(''),
      siteCpstCost: new FormControl(''),
      infIvmCost: new FormControl(''),
      infIvmCostOutSide: new FormControl(''),
      upgIndCltCost: new FormControl(''),
      createdAt: new FormControl(''),
      updatedAt: new FormControl('')
    });
    // this.actionFormGroup = new FormGroup({
    //   id: new FormControl(''),
    //   code: new FormControl('', [Validators.required]),
    //   stage: new FormControl('', [Validators.required]),
    //   fromDate: new FormControl(''),
    //   toDate: new FormControl('')
    // });
  }

  searchData(sortBy: string, sortOrder: string, searchKey: string) {
    // try {
    //   this.prodEqptPetrolService.search(sortBy, sortOrder, searchKey).subscribe(rs => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.allProdEqptPetrol = result.data;
    //     } else {
    //       this.toast.error(result.message);
    //     }
    //   }, error => {
    //     this.toast.error(error.statusText);
    //   })
    // } catch (error) {
    //   this.toast.error(error.statusText);
    // }
    try {
      this.industrialClustersService.getList().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listIndustrialClusters = result.data;
          console.log({ listIndustrialClusters: this.listIndustrialClusters });
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      });
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string']
    this.searchData(this.sortBy, this.sortOrder, this.searchKey);
  }

  create() {
    this.routerService.navigate(['category/industry-and-trade/15/create'], { queryParams: {} });
  }

  edit(id: string) {
    this.routerService.navigate(['category/industry-and-trade/15/update', id], { queryParams: {} });
  }

  delete(id: string) {
    this.title = "category-prod-eqpt-petrol-confirmdelete_title";
    this.subTitle = "category-prod-eqpt-petrol-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  select(id: string) {

  }

  submit($event) {
    try {
      this.prodEqptPetrolService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("delete-success"));
          this.searchData(this.sortBy, this.sortOrder, this.searchKey)
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }

    this.deleteModal.close()
  }

  //#region event emitter
  open() {
    this.isHidden = false;
    this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    console.log('open')
  }

  close() {
    this.isHidden = true;
    this.onClose.emit();
  }
  //#endregion

  //#region target
  get id() {
    return this.actionFormGroup.get('id');
  }

  get code() {
    return this.actionFormGroup.get('code');
  }

  get stage() {
    return this.actionFormGroup.get('stage');
  }

  get fromDate() {
    return this.actionFormGroup.get('fromDate');
  }

  get toDate() {
    return this.actionFormGroup.get('toDate');
  }

  get actionFormGroupComtrol() {
    return this.actionFormGroup.controls;
  }

  submitTarget() {
    const form = this.actionFormGroup.value;
    let data = form as StageModel;

    if (data.id.toString() === '') {
      // Tạo mới
      try {
        const reqObjectData = {
          "code": data.code,
          "stage": data.name,
          "fromDate": data.fromDate,
          "toDate": data.toDate,
        }
        console.log(reqObjectData)
        this.stageService.create(reqObjectData).subscribe(rs => {
          let result = rs as ApiReturnModel;
          console.log(result)
          if (result.code == 0) {
            this.toast.success(this.translate.instant("create-success"));

            this.routerService.navigate(['/zoning-management/stage'], {});
          } else {
            this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    } else {
      // Cập nhật
      try {
        this.stageService.update(data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("update-success"));

            this.routerService.navigate(['/zoning-management/stage'], {});
          } else {
            this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }
  }

  back() {
    this.routerService.navigate(['/zoning-management/stage'], { queryParams: {} });
  }

  //#endregion

}
