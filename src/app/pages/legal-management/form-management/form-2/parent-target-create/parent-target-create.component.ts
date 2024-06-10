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
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '@env/environment';
import { Constant } from '@core/constant/api-main/Constant';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { PlanTargetModel } from '../../../shared/models/plan-target.model';
import { PlanTargetService } from '../../../shared/services/plan-target.service';
import { UnitModel } from '../../../../category/shared/models/unit.model';
import { UnitService } from '../../../../category/shared/services/unit.service';
import { IconModel } from '../../../shared/models/icon.model';
import { IconService } from '../../../shared/services/icon.service';
import { ReportModel } from '../../../shared/models/report.model';

@Component({
  selector: 'app-parent-target-create',
  templateUrl: './parent-target-create.component.html',
  styleUrls: ['./parent-target-create.component.scss'],
})
export class ParentTargetCreateComponent implements OnInit {
  apiUrl = environment.MAIN_API_URL;

  @ViewChild('modalPlanTarget')
  private modalContent: TemplateRef<ParentTargetCreateComponent>;
  private modalRef: NgbModalRef;
  actionFormGroup: FormGroup;

  constructor(
    private planTargetService: PlanTargetService,
    private unitService: UnitService,
    private iconService: IconService,

    private modalService: NgbModal,
    private http: HttpClient,
    private toast: ToastrService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.resetForm();
  }

  resetForm() {
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required]),
    });
  }

  open() {
    this.modalRef = this.modalService.open(this.modalContent);
    this.modalRef.result.then();
  }

  close() {
    this.modalRef.close();
  }

  get name() {
    return this.actionFormGroup.get('name');
  }

  submit() {
    this.toast.info('Tính năng đang trong quá trình phát triển');
  }
}
