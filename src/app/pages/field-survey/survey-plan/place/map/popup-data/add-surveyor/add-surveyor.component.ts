import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@core/lib/basic';
import { Constant } from '@core/constant/AnyConstant';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UsersModel } from '@app/pages/system-management/shared/models/user.model';

import { SurveyModel, SurveyorModel } from '@app/shared/models/survey.model';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { SurveyorService } from '@app/pages/field-survey/shared/services/surveyor.services';
import { SurveyPlanService } from '@app/pages/field-survey/shared/services/survey-plan.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'add-surveyor',
  templateUrl: './add-surveyor.component.html',
  styleUrls: ['./add-surveyor.component.scss'],
})
export class AddSurveyorComponent implements OnInit {
  defaultRoles = Constant.DEFAULT_ROLES;

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('userPermissionModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  page = 1;
  pageSize = 10;
  searchKey = '';

  showingUsers: SurveyorModel[] = [];
  selectionUsers: SurveyorModel[] = [];

  surveyData: SurveyModel;
  surveyId: string = '';
  surveyCode: string = '';

  surveyorValue: SurveyorModel;

  constructor(
    public authService: AuthService,
    private surveyorService: SurveyorService,
    private surveyPlanService: SurveyPlanService,
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private activatedRoute: ActivatedRoute
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.surveyId = params.id;
    });
    if (!this.size) { this.size = 'md'; } // size: sm, md, lg
  }

  ngOnInit(): void { }

  clickLink() {
    this.onClick.emit(this.surveyorValue);
  }

  open() {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
    this.page = 1;
    this.selectionUsers = [];
    this.searchKey = '';
    this.loadData(this.surveyId);
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  close() {
    this.modalReference.close();
  }

  loadData(surveyId) {
    this.surveyPlanService.readSurvey(surveyId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.surveyData = result.data as SurveyModel;
          this.surveyCode = this.surveyData.code;
          this.loadUserAssigned(this.surveyCode, this.searchKey);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  loadUserAssigned(surveyCode, searchKey) {
    this.surveyorService.getListAssigningSurveyor(surveyCode, searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;      
      if (result.code == 0) {
        this.showingUsers = result.data as SurveyorModel[];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    });
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadUserAssigned(this.surveyCode, this.searchKey);
  }

  checkAvatarUrl(str: string) {
    if (str) { return true; }
    else { return false; }
  }
}
