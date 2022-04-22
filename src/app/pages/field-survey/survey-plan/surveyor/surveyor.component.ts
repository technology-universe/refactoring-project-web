import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from "@shared/models/global.model";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import { BasicService } from "@core/services/basic/basic.service";
import { MainService } from "@core/services/main/main.service";
import { ObjectFieldModel, BaseEntModel } from "@app/shared/models/main.model";

import { InspectionPlanModel } from "@app/pages/inspection/shared/models/plan.model";
import { PlanService } from "@app/pages/inspection/shared/services/plan.service";
// import { InspectionPlanModel } from '../../shared/models/plan.model';
// import { PlanService } from '../../shared/services/plan.service';

@Component({
  selector: 'app-surveyor',
  templateUrl: './surveyor.component.html',
  styleUrls: ['./surveyor.component.scss']
})
export class SurveyorComponent implements OnInit {

  code: string = "InspectionPlan";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  dataId: string = "";
  showingData: InspectionPlanModel = new InspectionPlanModel();
  notShowingFields: string[] = ["Id", "Targets", "FinishTargets"];
  targets: BaseEntModel[] = [];
  finishTargets: string[] = [];

  constructor(
    private mainService: MainService,
    private authService: AuthService,
    private routerService: Router,
    private activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    private planService: PlanService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  ngOnInit(): void {
    this.loadData(this.dataId);
  }

  loadData(id: string) {
    console.log("detail-id: ", id);

    let rs = {"code":0,"message":"Thành công","data":{"targets":[{"code":"0301225328-014","name":"CHI NHÁNH CÔNG TY CỔ PHẦN BÔNG VIỆT NAM TẠI BÌNH DƯƠNG","businessCode":"PB04040087911","businessName":"Chi nhánh Công ty Cổ Phần Bông Việt Nam tại Bình Dương","businessAddress":"Khu phố 2, phường Thới Hòa, thị xã Bến Cát, tỉnh Bình Dương","economicSectors":[],"shapeCoords":"595756.7992,1225669.5834","id":"082df632-89ac-4a5f-8ca5-002c0e28f7c9","address":"9-1","note":"211129_122836_271-0-0-Banghieu-MD36.png.png, 211129_122846_997-0-0-Truso-MD36.png.png,","createdAt":"2021-12-17 22:23:07"},{"code":"302536319","name":"Công Ty Cổ Phần Sản Xuất Hương Liệu Ếch Vàng","businessCode":"302536319","businessName":"Công Ty Cổ Phần  Sản Xuất Hương Liệu Ếch Vàng","businessAddress":"Số 31, đường số 8, khu công nghiệp Việt Nam - Singapore, khu phố Bình Đán, phường Bình Hòa, thành phố Thuận An, tỉnh Bình Dương","economicSectors":[],"shapeCoords":"606920.0852,1208905.2976","id":"b0a4c49e-abcc-4532-9fe7-006c108569b3","address":"Số 31, đường số 8, khu công nghiệp Việt Nam - Singapore, khu phố Bình Đán, phường Bình Hòa, thành phố Thuận An, tỉnh Bình Dương","note":"211127_130410_601-0-0-Banghieu-MD36.png.png, 211127_130332_190-0-0-Truso-MD36.png.png,","statusUpdAt":"2022-01-20 14:19:16","createdAt":"2021-12-26 14:38:24","updatedAt":"2022-01-20 14:19:16"}],"finishTargets":[],"code":"2021","objects":{"code":"ENTER","name":"Doanh nghiệp","objClass":"InspectionObjects","id":"d5f3ed80-5cce-45fe-ae8a-b2ca623340aa"},"fields":{"code":"W16","name":"Khoa học, công nghệ","lgspId":"10662","syncStatus":"1","syncDate":"8/2/2021 12:00:00 AM","id":"d4a7dd70-aa02-4e1a-1749-08d95566f30e"},"type":{"code":"INSPEC","name":"Thanh tra","objClass":"InspectionType","id":"108e222c-2bb5-4557-a1ea-6a717f805d3e"},"period":"Quý I","start":"2021-12-23","end":"2021-12-31","implementAgency":{"code":"THTRA","name":"Thanh tra Sở","objClass":"InspectionImplAgency","id":"dac7b5fa-9f25-4cc0-87c0-2223c7ab54b3"},"coordinatingAgency":{"code":"TEST","name":"Thử nghiệm","objClass":"InspectionCoordinateAgency","id":"05294fc2-96d0-400a-a80e-a908ce29ef3d"},"content":"Thử nghiệm","note":"Thử nghiệm","id":"bb0ec457-1e55-4b98-3e49-08d9d1c340c2","createdAt":"2022-01-07 16:51:18","updatedAt":"2022-01-21 14:43:38"}}
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.showingData = result.data;
      this.targets = this.showingData["targets"]
        ? this.showingData["targets"]
        : [];
      this.finishTargets = this.showingData["finishTargets"]
        ? this.showingData["finishTargets"]
        : [];
      this.loadObjFields();
    } else {
      if (!this.authService.checkInvalidResponse(result))
        this.toast.error(result.message);
    }

    // this.planService.readInspectionPlan(id).subscribe(
    //   (rs) => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.showingData = result.data;
    //       this.targets = this.showingData["targets"]
    //         ? this.showingData["targets"]
    //         : [];
    //       this.finishTargets = this.showingData["finishTargets"]
    //         ? this.showingData["finishTargets"]
    //         : [];
    //       this.loadObjFields();
    //     } else {
    //       if (!this.authService.checkInvalidResponse(result))
    //         this.toast.error(result.message);
    //     }
    //   },
    //   (error) => {
    //     this.toast.error(error.message);
    //   }
    // );
  }

  loadObjFields() {
    let rs = {"code":0,"message":"Thành công","data":[{"code":"Id","name":"Id kế hoạch thanh tra","nameEn":"Id","dataType":"string","allowShare":1,"objClassCode":"InspectionPlan","codeOnDb":"Id","seqNum":1,"required":2,"allowStatistic":0,"preventEdit":1,"validateRegex":"UUID","id":"e92e8a8c-1681-4eba-9932-b7b55d453d11"},{"code":"Targets","name":"Đối tượng được thanh tra","nameEn":"Targets","dataType":"List<BaseEnt>","allowShare":1,"objClassCode":"InspectionPlan","apiURL":"{MainApiURL}/BaseEnt/selectbox","componentUI":"Combobox(MultiChoice)","codeOnDb":"Targets","seqNum":2,"required":3,"allowStatistic":0,"preventEdit":0,"id":"be8736ac-5b45-41e9-bfd4-3a4944bd2fe3"},{"code":"FinishTargets","name":"Đối tượng đã được thanh tra","nameEn":"FinishTargets","dataType":"List<string>","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"TextView","codeOnDb":"FinishTargets","seqNum":3,"required":0,"allowStatistic":0,"preventEdit":1,"id":"5f06773b-f7de-492f-9b7d-e04673467b44"},{"code":"Code","name":"Mã thanh tra kiểm tra","nameEn":"Code","dataType":"string","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"InputText","codeOnDb":"Code","seqNum":4,"required":3,"allowStatistic":0,"preventEdit":0,"maxSize":255,"validateRegex":"CODE","id":"ec068df0-555a-459f-8ec5-ead839285ada"},{"code":"Objects","name":"Đối tượng","nameEn":"Objects","dataType":"ObjType","allowShare":1,"objClassCode":"InspectionPlan","apiURL":"{MainApiURL}/ObjType/byObjClass/InspectionObjects","componentUI":"Combobox(SingleChoice)","codeOnDb":"Objects","seqNum":6,"required":0,"allowStatistic":1,"preventEdit":0,"id":"a650eaa3-2f46-4860-a1aa-4cdc181d8579"},{"code":"Fields","name":"Lĩnh vực","nameEn":"Fields","dataType":"AdmstrProcedSector","allowShare":1,"objClassCode":"InspectionPlan","apiURL":"{MainApiURL}/AdmstrProcedSector","componentUI":"Combobox(SingleChoice)","codeOnDb":"Fields","seqNum":8,"required":3,"allowStatistic":0,"preventEdit":0,"id":"5125267a-6c1c-47e9-8402-b39fb233f13a"},{"code":"Type","name":"Loại hình (hình thức) kiểm tra","nameEn":"Type","dataType":"ObjType","allowShare":1,"objClassCode":"InspectionPlan","apiURL":"{MainApiURL}/ObjType/byObjClass/InspectionType","componentUI":"Combobox(SingleChoice)","codeOnDb":"Type","seqNum":10,"required":3,"allowStatistic":1,"preventEdit":0,"id":"0cfc99a4-962a-4f17-b6db-605da8440650"},{"code":"Period","name":"Thời kỳ kiểm tra","nameEn":"Period","dataType":"string","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"InputText","codeOnDb":"Period","seqNum":11,"required":3,"allowStatistic":0,"preventEdit":0,"maxSize":255,"id":"035c7166-3aa9-4cd3-9e1a-4bd8a0b538a0"},{"code":"Start","name":"Thời gian bắt đầu kiểm tra","nameEn":"Start","dataType":"Date","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"Calendar(Date)","codeOnDb":"Start","seqNum":12,"required":0,"allowStatistic":0,"preventEdit":0,"validateRegex":"DATE","id":"b4bd45e8-40b0-4708-a80f-cbab27bd041e"},{"code":"End","name":"Thời gian kết thúc kiểm tra","nameEn":"End","dataType":"Date","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"Calendar(Date)","codeOnDb":"End","seqNum":13,"required":0,"allowStatistic":0,"preventEdit":0,"validateRegex":"DATE","id":"243b5365-e4b2-46da-8290-4312e71da064"},{"code":"ImplementAgency","name":"Đơn vị thực hiện","nameEn":"ImplementAgency","dataType":"ObjType","allowShare":1,"objClassCode":"InspectionPlan","apiURL":"{MainApiURL}/ObjType/byObjClass/InspectionImplAgency","componentUI":"Combobox(SingleChoice)","codeOnDb":"ImplementAgency","seqNum":15,"required":0,"allowStatistic":1,"preventEdit":0,"id":"aae4f4fc-9e37-476c-b636-50b5afe05354"},{"code":"CoordinatingAgency","name":"Cơ quan phối hợp","nameEn":"CoordinatingAgency","dataType":"ObjType","allowShare":1,"objClassCode":"InspectionPlan","apiURL":"{MainApiURL}/ObjType/byObjClass/CoordinateAgency","componentUI":"Combobox(SingleChoice)","codeOnDb":"CoordinatingAgency","seqNum":17,"required":0,"allowStatistic":1,"preventEdit":0,"id":"7822f5c2-c72a-4d93-9bc9-f29c398c32ce"},{"code":"Content","name":"Nội dung","nameEn":"Content","dataType":"string","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"InputText","codeOnDb":"Content","seqNum":18,"required":0,"allowStatistic":0,"preventEdit":0,"maxSize":255,"id":"2883f8e8-76c4-4b16-9ba7-08267937b906"},{"code":"Note","name":"Ghi chú","nameEn":"Note","dataType":"string","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"TextArea","codeOnDb":"Note","seqNum":19,"required":0,"allowStatistic":0,"preventEdit":0,"maxSize":255,"id":"8f667ab9-ee47-4b9d-bebd-0a6b8b9d4dee"},{"code":"CreatedAt","name":"Thời điểm tạo","nameEn":"CreatedAt","dataType":"DateTime","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"TextView","codeOnDb":"CreatedAt","seqNum":20,"required":2,"allowStatistic":0,"preventEdit":1,"validateRegex":"DATE_TIME","id":"cf5f78d0-5c81-4e13-94ea-1e4c3bb6ba87"},{"code":"UpdatedAt","name":"Thời điểm cập nhật","nameEn":"UpdatedAt","dataType":"DateTime","allowShare":1,"objClassCode":"InspectionPlan","componentUI":"TextView","codeOnDb":"UpdatedAt","seqNum":21,"required":2,"allowStatistic":0,"preventEdit":1,"validateRegex":"DATE_TIME","id":"05220383-a117-4931-8948-b23c83418e22"}]}
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.objFields = result.data;
    } else {
      if (!this.authService.checkInvalidResponse(result))
        this.toast.error(result.message);
    }
  
    // this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(
    //   (rs) => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.objFields = result.data;
    //     } else {
    //       if (!this.authService.checkInvalidResponse(result))
    //         this.toast.error(result.message);
    //     }
    //   },
    //   (error) => {
    //     this.toast.error(error.message);
    //   }
    // );
  }

  back() {
    this.basicService.backToPreviousPage(`inspection/plan`);
  }

  searchSurveyor($event) {
    console.log($event);
  }
}
