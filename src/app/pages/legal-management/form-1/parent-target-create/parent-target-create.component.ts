import {
  Component,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '@env/environment';
import { HttpClient } from '@angular/common/http';
import { UnitService } from '@app/pages/category/shared/services/unit.service';
import { IconService } from '../../shared/services/icon.service';
import { PlanTargetService } from '../../shared/services/plan-target.service';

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
