import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { UsersModel } from '@app/pages/system-management/shared/models/user.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { DepartmentModel, ObjTypeModel } from '@app/shared/models/layerlist.model';
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { TeamMembersModelGet, TeamMembersModelShow } from '@app/pages/inspection-v2/shared/models/team.model';
import { DepartmentService } from '@app/pages/category/shared/services/department.service';
import { MainService } from '@app/core/services/main/main.service';
import { InspectionMemberTypeEnum, InspectionTeamMemberPositionEnum } from '@app/shared/enums/inspection-member-type.enum';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
@Component({
    selector: 'config-modal',
    templateUrl: './config-modal.component.html',
    styleUrls: ['./config-modal.component.scss']
})
export class ConfigModalComponent implements OnInit {


    loading: boolean = true;

    @Output() onClick = new EventEmitter<any>();
    @Input() size: string;
    @Input() isCreatePage: boolean;
    @Input() inData: TeamMembersModelShow[];

    @ViewChild('addTeamMemberModal') modal: any;
    closeResult: string;
    modalReference: NgbModalRef;

    page: number = 1;
    pageSize: number = 8;
    searchKey: string = "";


    allUsers: UsersModel[] = [];
    showingUsers: UsersModel[] = [];
    selectedUsers: UsersModel[] = [];
    teamMembers: TeamMembersModelGet[] = [];
    tempData: TeamMembersModelShow[] = [];
    outData: TeamMembersModelShow[] = [];
    positionList: ObjTypeModel[] = [];
    listDepartment: DepartmentModel[] = [];
    selected: string = 'selected';
    notselected: string = 'notselected';
    mode: string = '';
    departmentId: string = '';
    modeList = [
        {
            id: 'selected',
            name: 'Đã chọn'
        },
        {
            id: 'notselected',
            name: 'Chưa chọn'
        }
    ]
    selectedDepartment: DepartmentModel = {
        id: '',
        code: '',
        name: 'Tất cả',
        parentId: '',
        show: '1'
    };
    listType: ObjTypeModel[] = [];
    listFilterType: ObjTypeModel[] = [];
    selectedType: boolean = false;
    inspectionMemberStatus: string
    inspectionTeamMemberReason: string

    constructor(private teamService: TeamService, public authService: AuthService, private userService: UserService, public toast: ToastrService,
        public translate: TranslateService, private modalService: NgbModal, private userPermissionService: UserPermissionService,
        private departmentService: DepartmentService, private mainService: MainService, 
                private _documentService: DocumentService) {
        if (!this.size) this.size = 'lg'; //size: sm, md, lg
    }

    ngOnInit(): void {
        this.getListDepartment();
        this.getPositionList();
        this.getListType();
    }
    getListDepartment() {
        this._documentService.getListDepartmentV2("").subscribe(rs => {
            const result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listDepartment = result.data as DepartmentModel[];
                this.listDepartment.unshift(this.selectedDepartment);
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }
    getPositionList() {
        this.teamService.getPosition('InspectionTeamMembers').subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.positionList = result.data;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    getListType() {
        this.mainService.getListObjTypesByObjClass("InspectionTeamMemberStatus", "").subscribe(rs => {
            const result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listType = result.data as ObjTypeModel[];
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    configSelectedList() {
        this.selectedUsers = [];
        this.tempData = [...this.inData];
        this.tempData.forEach(u => {
            if (this.showingUsers.some(s => s.id == u.user?.id)) {
                this.selectedUsers.push(this.showingUsers.find(f => f.id == u.user?.id));
            }
        })

        if (this.teamMembers.length > 0) {
            this.listFilterType = this.listType.filter(x => x.code != InspectionMemberTypeEnum.CREATE)
        }
        else {
            this.listFilterType = this.listType.filter(x => x.code == InspectionMemberTypeEnum.CREATE)
        }
    }

    clickLink() {
        let listSelected = this.tempData.filter(o => 
            o.user?.id == (this.selectedUsers.find(u => u.id == o.user?.id) ?
                this.selectedUsers.find(u => u.id == o.user?.id).id : '')
        )

        if (this.tempData.length < this.selectedUsers.length) {
            this.toast.error(this.translate.instant('inspection-team-V2-team_members-selectposition-error'))
        } 
        else if(listSelected.filter(x => x.position.code == InspectionTeamMemberPositionEnum.TD).length > 1
            || listSelected.filter(x => x.position.code == InspectionTeamMemberPositionEnum.TD).length < 1) {
            this.toast.error(this.translate.instant('inspection-team-member-manager-required'))
        }
        else {
            if (this.tempData.length > this.selectedUsers.length) {
                this.tempData = this.tempData.filter(o => {
                    return o.user?.id == (this.selectedUsers.find(u => u.id == o.user?.id) ?
                        this.selectedUsers.find(u => u.id == o.user?.id).id : '');
                })
            }

            let emit = {
                data: this.tempData,
                inspectionMemberStatus: this.inspectionMemberStatus,
                inspectionTeamMemberReason: this.inspectionTeamMemberReason
            }
            let outData = JSON.parse(JSON.stringify(emit));
            this.onClick.emit(outData);
        }
    }

    checkAvatarUrl(str: string) {
        if (str) return true;
        else return false;
    }

    open(members) {
        this.teamMembers = members;
        this.selectedType = false;
        this.modalReference = this.modalService.open(this.modal, {
            ariaLabelledBy: 'modal-basic-title',
            centered: false,
            size: this.size
        });
        this.modalReference.result.then((result) => {
            this.closeResult = `Closed with: ${result}`;
        }, (reason) => {
            this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        });
        this.mode = '';
        this.departmentId = '';
        this.page = 1;
        this.tempData = [];
        this.searchKey = "";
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
    pageChange($event) {
        this.page = $event as number;
    }
    loadData(searchKey: string, filter: boolean = false) {
        this.loading = true;
        this.userService.getListAllUsers(searchKey).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.allUsers = result.data as UsersModel[];
                this.showingUsers = this.allUsers;
                if (!filter) {
                    this.configSelectedList();
                }
                if (filter) {
                    this.filterUser(this.mode, this.departmentId)
                }
                this.loading = false;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    search($event) {
        this.page = 1;
        this.searchKey = $event.search_string;
        this.loadData(this.searchKey, true);
    }


    checkDisabledSelectboxPosition(userId: string) {
        return this.selectedUsers.some(u => u.id == userId);
    }
    checkSelectedPosition(userId: string, positionCode: string) {
        return this.tempData.some(i => i.user?.id == userId && i.position?.code == positionCode)
    }
    onChangeMode($event: any) {
        this.mode = $event.id;
        this.filterUser(this.mode, this.departmentId);
    }
    onChangeDepartment($event: any) {
        this.departmentId = $event.id;
        this.filterUser(this.mode, this.departmentId);
    }

    filterUser(mode: string, departmentId: string) {
        this.showingUsers = this.allUsers;
        if (mode == this.selected) {
            this.showingUsers = this.allUsers.filter(a => {
                return this.selectedUsers.some(f => f.id == a.id)
            });
        } else if (mode == this.notselected) {
            this.showingUsers = this.showingUsers.filter(s => {
                return s.id != (this.selectedUsers.find(u => u.id == s.id) ?
                    this.selectedUsers.find(u => u.id == s.id).id : '');
            })
        }
        if (departmentId) {
            this.showingUsers = this.showingUsers.filter(s => {
                return s.department ? (s.department.id ? (s.department.id == departmentId) : false) : false;
            })
        }
    }

    onChangePosition($event: any, userId: string) {
        let data = {
            user: this.showingUsers.find(x => x.id == userId),
            position: this.positionList.find(p => p.code == $event.target.value)
        }
        if (this.tempData.some(o => o.user?.id == userId)) {
            let index = this.tempData.findIndex(f => f.user?.id == userId);
            this.tempData.splice(index, 1);
            this.tempData.splice(index, 0, data)
        } else {
            this.tempData.push(data);
        }

    }

    onChangeType($event) {
        this.selectedType = true;
        this.inspectionMemberStatus = $event.data.code;
    }

    filterListUserByChangeType() {
        const teamManager = this.tempData?.find(item => item?.position?.code === InspectionTeamMemberPositionEnum.TD);
        const result =
            this.inspectionMemberStatus === InspectionMemberTypeEnum.ADD_NEW ||
            this.inspectionMemberStatus === InspectionMemberTypeEnum.CHANGE_MEMBER ?
            this.showingUsers?.filter(user => user?.id !== teamManager?.user?.id) :
            this.showingUsers;
        return result;
    }

    filterListPositionByChangeType() {
        const result =
            this.inspectionMemberStatus === InspectionMemberTypeEnum.ADD_NEW ||
            this.inspectionMemberStatus === InspectionMemberTypeEnum.CHANGE_MEMBER ?
            this.positionList.filter(position => position.code !== InspectionTeamMemberPositionEnum.TD) :
            this.positionList;
        return result;
    }
}
