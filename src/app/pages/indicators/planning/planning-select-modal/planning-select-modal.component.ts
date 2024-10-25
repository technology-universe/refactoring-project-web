import {
  Component,
  Output,
  OnInit,
  TemplateRef,
  ViewChild,
  EventEmitter,
} from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { PlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { TargetService } from '../../shared/services/target.service';
import { YearModel } from '../../shared/models/year.model';
import { YearService } from '../../shared/services/year.service';

@Component({
  selector: 'app-planning-select-modal',
  templateUrl: './planning-select-modal.component.html',
  styleUrls: ['./planning-select-modal.component.scss'],
})
export class PlanningSelectModalComponent implements OnInit {
  @ViewChild('modal')
  private modalContent: TemplateRef<PlanningSelectModalComponent>;
  private modalRef: NgbModalRef;
  @Output() passEntry: EventEmitter<any> = new EventEmitter();

  planId: string;
  reportId: string;
  plans: PlanModel[] = [];
  selectedPlanId: string;

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = '';
  sortBy: string = '';
  sortOrder: string = '';
  year: string;

  years: YearModel[] = [];

  constructor(
    private service: PlanService,
    public targetService: TargetService,
    public yearService: YearService,

    private modalService: NgbModal,
    public toast: ToastrService,
    public translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.loadYear();

    this.sortBy = 'name';
    this.sortOrder = 'asc';

    //this.loadData();
  }

  loadYear() {
    this.yearService.getList().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.years = result.data;

          let currentYearString = new Date().getFullYear().toString();
          let currentYearModel = this.years.find(
            (x) => x.year == currentYearString
          );
          if (currentYearModel) {
            this.year = currentYearModel.year;
          } else {
            this.year = '0';
          }
          //this.loadData();
        } else {
          this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  loadData() {
    if (!this.year || this.year == '0') {
      this.loadAll_all();
    } else {
      this.loadData_byYear();
    }
  }

  loadAll_all() {
    this.service
      .search(
        this.sortBy,
        this.sortOrder,
        this.searchKey,
        '',
        this.reportId,
        ''
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            // Loại bỏ Plan hiện tại ra khỏi danh sách chọn
            let plans = result.data;
            let exitsPlan = result.data.find((x) => x.id == this.planId);
            if (exitsPlan) {
              plans.splice(plans.indexOf(exitsPlan), 1);
            }

            this.plans = plans;
          } else {
            this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  loadData_byYear() {
    this.service
      .search(
        this.sortBy,
        this.sortOrder,
        this.searchKey,
        '',
        this.reportId,
        this.year
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            // Loại bỏ Plan hiện tại ra khỏi danh sách chọn
            let plans = result.data;
            let exitsPlan = result.data.find((x) => x.id == this.planId);
            if (exitsPlan) {
              plans.splice(plans.indexOf(exitsPlan), 1);
            }

            this.plans = plans;
          } else {
            this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  open() {
    this.modalRef = this.modalService.open(this.modalContent);
    this.modalRef.result.then();
  }

  close() {
    this.modalRef.close();
    this.passEntry.emit();
  }

  importData(planId: string) {
    this.selectedPlanId = planId;
    this.close();
  }
}
