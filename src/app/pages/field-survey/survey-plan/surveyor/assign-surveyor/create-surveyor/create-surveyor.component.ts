import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from "@angular/core";
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
// import { PermissionService } from "../../shared/services/permission.service";
// import { UserService } from "../../shared/services/user.service";
// import { UsersModel } from "../../shared/models/user.model";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import { ApiReturnModel } from "@shared/models/global.model";
import { Basic } from "@core/lib/basic";
import { Constant } from "@core/constant/AnyConstant";
import { AuthService } from "@app/core/services/auth/auth.service";
import { UsersModel } from "@app/pages/system-management/shared/models/user.model";
import { PermissionService } from "@app/pages/system-management/shared/services/permission.service";
import { SurveyorService } from "../shared/services/surveyor.services";
import { SurveyModel } from "@app/shared/models/survey.model";
import { UserService } from "@app/pages/system-management/shared/services/user.service";

@Component({
  selector: "create-surveyor",
  templateUrl: "./create-surveyor.component.html",
  styleUrls: ["./create-surveyor.component.scss"],
})
export class CreateSurveyorComponent implements OnInit {
  defaultRoles = Constant.DEFAULT_ROLES;

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;
  @Input() surveyData: SurveyModel;

  @ViewChild("userPermissionModal") modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  page: number = 1;
  pageSize: number = 5;
  searchKey: string = "";

  allUsers: UsersModel[] = [];
  permUsers: UsersModel[] = [];
  showingUsers: UsersModel[] = [];
  selectionSurveyors: SurveyModel[] = []; // let surveyId = this.surveyData.id;
  selectionUsers: UsersModel[] = [];

  constructor(
    public authService: AuthService,
    private surveyorService: SurveyorService,
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private userService: UserService
  ) {
    if (!this.size) this.size = "md"; //size: sm, md, lg
  }

  ngOnInit(): void {}

  clickLink() {
    let data = {
      selectionSurveyors: this.selectionSurveyors,
      selectionUsers: this.selectionUsers,
    };
    this.onClick.emit(data);
  }

  open() {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: "modal-basic-title",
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
    this.searchKey = "";
    this.loadData(this.searchKey);
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  close() {
    this.modalReference.close();
  }

  loadData(searchKey: string) {
    debugger
    // let surveyCode = this.surveyData.code;
    this.getAllUser(searchKey);
    // this.getUserPermission(groupPermissionId);
  }

  // getAllUser(searchKey: string, surveyCode: string) {
  //   this.surveyorService.getListAssigningSurveyor(surveyCode).subscribe((rs) => {
  //     let result = rs as ApiReturnModel;
  //     if (result.code == 0) {
  //       this.showingSurveyors = result.data;
  //       // this.allUsers = [];
  //       // for (let user of result.data) {
  //       //   if (user.role.code != "ADMIN") this.allUsers.push(user);
  //       // }
  //       // this.getUserPermission(this.groupPermissionId);
  //     } else {
  //       if (!this.authService.checkInvalidResponse(result))
  //         this.toast.error(result.message);
  //     }
  //   },
  //   (error) => {
  //     this.toast.error(error.message);
  //   })
  // }

  getAllUser(searchKey: string){
    this.userService.getListUsers(searchKey).subscribe(rs => {
      debugger
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.showingUsers = [];
        for (let user of result.data) {
          if (user.role.code != "ADMIN") this.showingUsers.push(user);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getUserPermission(groupPermissionId: string) {
    // this.permService
    //   .UP_getListByGroupPermission(groupPermissionId, "")
    //   .subscribe(
    //     (rs) => {
    //       let result = rs as ApiReturnModel;
    //       if (result.code == 0) {
    //         this.permUsers = [];
    //         for (let item of result.data) {
    //           this.permUsers.push(item.user);
    //         }
    //         this.showingSurveyors = Basic.diffArray(this.allUsers, this.permUsers);
    //       } else {
    //         if (!this.authService.checkInvalidResponse(result))
    //           this.toast.error(result.message);
    //       }
    //     },
    //     (error) => {
    //       this.toast.error(error.message);
    //     }
    //   );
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

  checkBox(user: UsersModel) {
    return this.selectionUsers.some(function (el) {
      return el.id === user.id;
    });
  }

  checkAvatarUrl(str: string) {
    if (str) return true;
    else return false;
  }
}
