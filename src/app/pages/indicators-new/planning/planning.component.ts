import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@app/core/lib/validator';

import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

import { PlanModel } from '@app/pages/indicators/shared/models/plan.model';
import { YearModel } from '@app/pages/indicators/shared/models/year.model';

import { PlanService } from '../shared/services/plan.service';
import { IndicatorGovModel } from '../shared/models/indicator-gov.model';
import { YearService } from '../shared/services/year.service';

export interface Plan {
    id: string;
    name: string;
    year: number;
    type: string;
    slth: string;
    growth: string;
    vanban: string;
    status: string;
}

@Component({
  selector: 'app-planning', 
  templateUrl: './planning.component.html',
  styleUrls: ['./planning.component.scss']
})

export class PlanningComponent implements OnInit {

  formgroupPlan: FormGroup;

  title: string;
  currentDate: string;
  selectedYear: number | null = null;
  selectedType: string | null = null;
  tabIndex = 0;
  addButtonLabel = 'Tạo kế hoạch tổng quát';

  // Modal State
  isModalTongquat = false;
  isModalChitiet  = false;
  isModalConfirm  = false;

  modalTitle = '';
  editingPlan: Plan | null = null;
  //formPlan: Plan = this.initForm();  

  plans: PlanModel[] = [];
  selectedPlan!: Plan;

  pageIndex: number = 1;
  pageSize: number = 5;  
  totalRecords: number;
  searchKey: string = '';
  searchTimeout: any;
  sortBy: string = '';
  sortOrder: string = '';
  reportId: string;
  //searchTerm: string = '';
  
  year: string;
  years: YearModel[] = [];  
  chitieu: string = '';
  planToDelete: Plan | null = null; 
    
  chitieus: IndicatorGovModel[] = [];

  types = [
    { label: 'Tháng', value: 'Tháng' },
    { label: 'Quý', value: 'Quý' },
    { label: 'Năm', value: 'Năm' }
  ];

  statuses = [
    { label: 'Đang chạy', value: 'Active' },
    { label: 'Hoàn thành', value: 'Completed' },
    { label: 'Lưu trữ', value: 'Archived' }
  ]; 
  
  indicatorTree:  IndicatorGovModel[] = [];

  indicatorId: string;
  selectedNode: string;

  get actionFG() {
      return this.formgroupPlan.controls;
  }

  constructor(
    private fb: FormBuilder,
    private service: PlanService,
    private yearService: YearService,
    public toast: ToastrService,
    public translate: TranslateService    
  ) {

    this.title = "Quản lý kế hoạch"
    const d = new Date();
    this.currentDate = `Hôm nay, ${d.getDate()} tháng ${d.getMonth() + 1}, ${d.getFullYear()}`;

    this.formgroupPlan = this.fb.group({
      txtThuchien: ['', [Validators.required, Validators.maxLength(10),Validator.NumberValidator]],
      txtTangtruong: ['', [Validators.required, Validators.maxLength(10),Validator.NumberValidator]],
      cboNamgoc: [''],
      cboTThai: [''],
      txtVBInfo: ['', [Validator.TextValidator]]
    });

  }

  ngOnInit(): void {

    this.loadYear();
    this.loadIndicator();

  }
  
  async loadYear() {
    try {
      const result = <ApiReturnModel>(
        await this.yearService.search('', 'desc', '').toPromise()
      );
      if (result.code == 0) {
        this.years = result.data.filter((x) => x.show == '1');
        const currentYearString = new Date().getFullYear().toString();
        const currentYearModel: YearModel = this.years.find(
          (x) => x.year === currentYearString
        );
        this.year = currentYearModel?.year ?? this.years[0]?.year;

        this.loadData({
          first: 0,
          rows: this.pageSize
        });

      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  async loadData(event: any) {

    this.pageSize = event.rows;
    this.pageIndex = (event.first / event.rows) + 1;   

    try {
      const result = <ApiReturnModel>(
        await this.service
          .search(
            this.pageIndex,
            this.pageSize,
            this.sortBy,
            this.sortOrder,
            this.searchKey,
            '',
            this.reportId ?? '',
            !this.year || this.year == '0' ? '' : this.year
          )
          .toPromise()
      );
      if (result.code == 0) {
        this.plans = result.data.content
        this.totalRecords = result.data.totalElements  
        // "numOfElements": 2,
        // "totalElements": 6,
        // "totalPages": 3,              
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  } 
  
  convertToTreeNode(data: any[]): any[] {
    return data.map(item => ({
      key: String(item.id),
      label: item.name,
      children: item.indicators
        ? this.convertToTreeNode(item.indicators)
        : []
    }));
  }  

  loadIndicator() {
    this.service.getIndicatorList().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.indicatorTree = this.convertToTreeNode(result.data);
      } else {
        this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }  

  onPageSizeChange() {
    this.pageIndex = 1;      
    this.loadData({
      first: 0,
      rows: this.pageSize
    });  
  }   

  onSearch(){

    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.pageIndex = 1;
      this.loadData({
            first: 0,
            rows: this.pageSize
          });   
    }, 500);    
    
  }  
  
  clearSearch() {

    this.searchKey = '';
    this.pageIndex = 1;

    this.loadData({
      first: 0,
      rows: this.pageSize
    }); 

  }  

  // private initForm(): Plan {
  //     return {
  //         id: '',
  //         name: '',
  //         year: this.selectedYear || new Date().getFullYear(),
  //         type: 'Tháng',
  //         slth: '',
  //         growth: '',
  //         status: 'Active',
  //         vanban: ''
  //     };
  // }

  onTabChange(event: any){
    if(event.index === 0){
      this.addButtonLabel = 'Tạo kế hoạch tổng quát';
    }

    if(event.index === 1){
      this.addButtonLabel = 'Tạo kế hoạch chi tiết';
    }
  }
    
  openModal(plan?: Plan) {
      if (plan) {
          this.editingPlan = plan;
          this.modalTitle = 'Cập nhật Kế hoạch';
          //this.formPlan = { ...plan };
      } else {
          this.editingPlan = null;
          this.modalTitle = 'Thiết lập Kế hoạch Mới';
          //this.formPlan = this.initForm();
      }
      this.isModalTongquat = true;
  }  

  deletePlan(plan: Plan) {
      this.planToDelete = plan;
      this.isModalConfirm = true;
  }  

}
