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
import { SurveyorService } from '../../../../shared/services/surveyor.services';
import { SurveyorModel } from '@app/shared/models/survey.model';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { ppid } from 'process';

@Component({
  selector: 'create-surveyor',
  templateUrl: './create-surveyor.component.html',
  styleUrls: ['./create-surveyor.component.scss'],
})
export class CreateSurveyorComponent implements OnInit {
  defaultRoles = Constant.DEFAULT_ROLES;

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;
  @Input() surveyData: SurveyorModel[];

  @ViewChild('userPermissionModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  page = 1;
  pageSize = 5;
  searchKey = '';

  showingUsers: UsersModel[] = [];
  selectionUsers: UsersModel[] = [];

  constructor(
    public authService: AuthService,
    private surveyorService: SurveyorService,
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private userService: UserService
  ) {
    if (!this.size) { this.size = 'md'; } // size: sm, md, lg
  }

  ngOnInit(): void { }

  clickLink() {
    const data = {
      selectionSurveyors: this.surveyData,
      selectionUsers: this.selectionUsers,
    };
    this.onClick.emit(data);
  }

  open() {
    console.log(this.surveyData);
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
    this.loadData(this.searchKey);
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

  loadData(searchKey: string) {
    this.getAllUser(searchKey);
  }

  getAllUser(searchKey: string){
    this.userService.getListUsers(searchKey).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.showingUsers = [];
        for (const user of result.data) {
          if (user.role.code !== 'ADMIN') { this.showingUsers.push(user); }
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) { this.toast.error(result.message); }
      }
    }, error => {
      this.toast.error(error.message);
    });
  }

  onCheck(user: UsersModel, isChecked: boolean) {
    if (isChecked) {
      this.selectionUsers.push(user);
    } else {
      this.selectionUsers = Basic.removeData(this.selectionUsers, user);
    }
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.searchKey);
  }

  disableCheckbox(user: UsersModel) {
    let element = this.surveyData.find((el) => el.user.id === user.id);
    if (element) return true;
    else return false;
  }

  checkBox(user: UsersModel) {
    return this.surveyData.some(function(el) {
      return el.user.id === user.id;
    });
  }

  checkAvatarUrl(str: string) {
    if (str) { return true; }
    else { return false; }
  }
}
