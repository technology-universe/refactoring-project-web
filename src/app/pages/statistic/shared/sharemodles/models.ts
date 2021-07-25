export interface dataCreateApi {
    classCode: string,
    classSubCode: string,
    time: {
        year: number,
        quarter: string,
        month: number,
        timeStart: string,
        timeEnd: string
    },
    area: {
        districtCode: string,
        wardCode: string
    },
    criteria: {
        fieldCode: string,
        fieldValue: string
    }
}



export interface dataChartTabs {
    name?: string;
    countRecord?: number;
}


export interface dataTable {
    dataChart: dataChartTabs[];
    data: any[];
}

export interface districtNames {
    name: string;
    id2: string;
    nameEn: string;
}
export interface wardNames {
    name: string;
    id3: string;
    nameEn: string;
    id2: string;
}

export interface layer {
    name: string;
    nameEn?: string;
}

export interface statistic {
    layer: string,
    criterion: string,
    zoneDistrict?: string,
    zoneWard?: string,
    name: string,
    datepicker: {
        start: string,
        end: string
    }
}
export const listStatisticExample: statistic[] = [
    {
        layer: "Cụm công nghiệp",
        criterion: "không có",
        zoneDistrict: "Thành phố Thủ Dầu Một",
        zoneWard: "Phường Hiệp An",
        name: "Báo Cáo Cụm Công Nghiệp",
        datepicker: {
            start: "01/01/2021",
            end: "03/30/2021"
        }
    },
    {
        layer: "Khu công nghiệp",
        criterion: "không có",
        zoneDistrict: "Thành phố Thủ Dầu Một",
        zoneWard: "Phường Hiệp An",
        name: "Báo Cáo Khu Công Nghiệp",
        datepicker: {
            start: "04/01/2021",
            end: "06/30/2021"
        }
    }
]
export const dataexample: dataTable = {
    dataChart: [
        { name: "Xã Tân Long", countRecord: 12 },
        { name: "Xã Thường Tân", countRecord: 14 },
        { name: "Phường Hội Nghĩa", countRecord: 12 },
        { name: "Xã Tân Mỹ", countRecord: 22 },
        { name: "Phường Đông Hòa", countRecord: 22 },
        { name: "Xã Tân Long A", countRecord: 24 },
        { name: "Xã Thường Tân A", countRecord: 42 },
        { name: "Phường Hội Nghĩa A", countRecord: 52 },
        { name: "Xã Tân Mỹ A", countRecord: 32 },
        { name: "Phường Đông Hòa A", countRecord: 22 },
    ],
    data: [
        { name: "Cụm công nghiệp", phonenumber: 123123123 },
        { name: "Khu công nghiệp", phonenumber: 123123123 },
        { name: "Trung tâm thương mại", phonenumber: 123123123 },
        { name: "Siêu thị", phonenumber: 123123123 },
        { name: "Chợ", phonenumber: 123123123 },
        { name: "Cụm công nghiệp", phonenumber: 123123123 },
        { name: "Khu công nghiệp", phonenumber: 123123123 },
        { name: "Trung tâm thương mại", phonenumber: 123123123 },
        { name: "Siêu thị", phonenumber: 123123123 },
        { name: "Chợ", phonenumber: 123123123 },
        { name: "Cụm công nghiệp", phonenumber: 123123123 },
        { name: "Khu công nghiệp", phonenumber: 123123123 },
        { name: "Trung tâm thương mại", phonenumber: 123123123 },
        { name: "Siêu thị", phonenumber: 123123123 },
        { name: "Chợ", phonenumber: 123123123 },
        { name: "Cụm công nghiệp", phonenumber: 123123123 },
        { name: "Khu công nghiệp", phonenumber: 123123123 },
        { name: "Trung tâm thương mại", phonenumber: 123123123 },
        { name: "Siêu thị", phonenumber: 123123123 },
        { name: "Chợ", phonenumber: 123123123 },
    ]
}
export const dataExample3 = {
    "code": 0,
    "message": "Thành công",
    "data": {
        "modelCode": "PARENT",
        "statistical": [
            {
                "type": "Proj4112",
                "code": "PL1",
                "value": "Giữ nguyên hiện trạng",
                "sum": 0
            },
            {
                "type": "Proj4112",
                "code": "PL3",
                "value": "Cần cải tạo, nâng cấp",
                "sum": 0
            },
            {
                "type": "Proj4112",
                "code": "PL2",
                "value": "Chưa đảm bảo đủ điều kiện, mất an toàn",
                "sum": 0
            }
        ],
        "list": [
            {
                "code": "81300091103",
                "name": "Út Tuyền",
                "abbrName": null,
                "address": "698 CMT8, khu 6, Hiệp Thành, Thủ Dầu Một;",
                "ward": {
                    "code": "25831",
                    "name": "Xã Hưng Hòa",
                    "nameEn": null,
                    "level": "Xã",
                    "district": null,
                    "id": "5e381a38-de7c-4326-ac4f-0f56cc323e9f",
                    "createdAt": null
                },
                "district": {
                    "code": "719",
                    "name": "Bàu Bàng",
                    "nameEn": "Bau Bang",
                    "level": null,
                    "province": null,
                    "id": "b064969b-c8c8-497f-a5d3-c4ee58c5e04d",
                    "createdAt": null
                },
                "legalRep": null,
                "phoneNumber": null,
                "email": null,
                "economicSectors": [],
                "certStatus": {
                    "code": "NOT_CERT",
                    "name": "Chưa được cấp GCN đủ điều kiện",
                    "objClass": "CertOrNot",
                    "id": "aac8c1a4-bd6a-46a1-ac10-353d9521f4db",
                    "createdAt": null
                },
                "certNumber": null,
                "certAuthority": null,
                "certIssuedDate": "2021-03-24",
                "certExpDate": null,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "area": null,
                "constructPolicyDoc": null,
                "buildingPermits": null,
                "asBuilt": null,
                "appraisalFPFF": null,
                "eligibleFPFF": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "trafficConnect": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "enviProtectDoc": null,
                "numOfTanks": null,
                "tankCapacity": null,
                "gasolineCapacity": null,
                "oilCapacity": null,
                "consumpPetrol": null,
                "consumpGasoline": null,
                "consumpOil": null,
                "level": null,
                "supplier": null,
                "hasStoreRecoverSellEqpt": null,
                "hasIncidentRespEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "hasLightningProtectEqpt": null,
                "eqptStatus": {
                    "code": "UNTESTED",
                    "name": "Chưa kiểm định",
                    "objClass": "TestedOrUn",
                    "id": "30f655c1-8d6a-4973-92ce-cd2bb000ea99",
                    "createdAt": null
                },
                "safeDistance": null,
                "safeDistanceList": null,
                "safeDoc": null,
                "proj4112": null,
                "id": "629b8485-20b8-4b02-e6e8-08d9372a27f8",
                "objectId": 12,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        603104.2183999997,
                        1241012.3113000002
                    ]
                },
                "updatedAt": "2021-06-24 23:07:27",
                "status": 1,
                "statusUpdAt": "2021-06-24 23:07:27",
                "createdAt": "2021-06-24 23:07:27"
            },
            {
                "code": "81300091093",
                "name": "Trường An Lộc",
                "abbrName": "TAL",
                "address": "105 Quốc lộ 13, tổ 4, ấp Đồng Sổ, xã Lai Uyên, huyện Bàu Bàng",
                "ward": {
                    "code": "25822",
                    "name": "Thị trấn Lai Uyên",
                    "nameEn": null,
                    "level": "Thị trấn",
                    "district": null,
                    "id": "3370e261-b687-45c4-bcee-2ebf6c788d04",
                    "createdAt": null
                },
                "district": {
                    "code": "719",
                    "name": "Bàu Bàng",
                    "nameEn": "Bau Bang",
                    "level": null,
                    "province": null,
                    "id": "b064969b-c8c8-497f-a5d3-c4ee58c5e04d",
                    "createdAt": null
                },
                "legalRep": null,
                "phoneNumber": null,
                "email": null,
                "economicSectors": [],
                "certStatus": {
                    "code": "CERT",
                    "name": "Đã được cấp GCN đủ điều kiện",
                    "objClass": "CertOrNot",
                    "id": "175f7152-d358-4544-bb8a-228eb33656ab",
                    "createdAt": null
                },
                "certNumber": null,
                "certAuthority": "Cơ quan cấp giấy chứng nhận 01",
                "certIssuedDate": "2021-03-22",
                "certExpDate": null,
                "inforCLUR": null,
                "usingLandPurpose": "Xây dựng",
                "area": null,
                "constructPolicyDoc": "lsfoiwr",
                "buildingPermits": "Pẻmlsof",
                "asBuilt": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "appraisalFPFF": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "eligibleFPFF": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "trafficConnect": null,
                "enviProtectDoc": "http://qoeiqprotect.vn/doc1.docx",
                "numOfTanks": 4,
                "tankCapacity": 18203.54,
                "gasolineCapacity": 88173.98,
                "oilCapacity": 139903.82,
                "consumpPetrol": null,
                "consumpGasoline": null,
                "consumpOil": null,
                "level": null,
                "supplier": "Nhà cung cấp 01",
                "hasStoreRecoverSellEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "hasIncidentRespEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "hasLightningProtectEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "eqptStatus": {
                    "code": "TESTED",
                    "name": "Đã kiểm định",
                    "objClass": "TestedOrUn",
                    "id": "32847eaa-cd79-48c0-9e18-d05a892479fd",
                    "createdAt": null
                },
                "safeDistance": {
                    "code": "STD",
                    "name": "Đảm bảo theo quy chuẩn",
                    "objClass": "StdOrNot",
                    "id": "65e7668f-3681-4929-82bb-58ef077c534c",
                    "createdAt": null
                },
                "safeDistanceList": "điều kiện về khoảng cách an toàn 1",
                "safeDoc": "https://safedoc.vn/sfdc.xlsx",
                "proj4112": {
                    "code": "PL1",
                    "name": "Giữ nguyên hiện trạng",
                    "objClass": "Proj4112",
                    "id": "9c6987b1-d9db-42b6-8940-ec549faf282e",
                    "createdAt": null
                },
                "id": "de0d1829-5ebf-408f-e6de-08d9372a27f8",
                "objectId": 2,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        595174.0668000001,
                        1248826.8398000002
                    ]
                },
                "updatedAt": "2021-06-24 23:07:25",
                "status": 1,
                "statusUpdAt": "2021-06-24 23:07:25",
                "createdAt": "2021-06-24 23:07:25"
            },
            {
                "code": "81300091100",
                "name": "Công Bình",
                "abbrName": null,
                "address": " Quốc lộ 13, ấp Cây Sắn,  xã Lai Uyên, huyện Bàu Bàng, tỉnh Bình Dương;",
                "ward": {
                    "code": "25822",
                    "name": "Thị trấn Lai Uyên",
                    "nameEn": null,
                    "level": "Thị trấn",
                    "district": null,
                    "id": "3370e261-b687-45c4-bcee-2ebf6c788d04",
                    "createdAt": null
                },
                "district": {
                    "code": "719",
                    "name": "Bàu Bàng",
                    "nameEn": "Bau Bang",
                    "level": null,
                    "province": null,
                    "id": "b064969b-c8c8-497f-a5d3-c4ee58c5e04d",
                    "createdAt": null
                },
                "legalRep": null,
                "phoneNumber": null,
                "email": null,
                "economicSectors": [],
                "certStatus": {
                    "code": "NOT_CERT",
                    "name": "Chưa được cấp GCN đủ điều kiện",
                    "objClass": "CertOrNot",
                    "id": "aac8c1a4-bd6a-46a1-ac10-353d9521f4db",
                    "createdAt": null
                },
                "certNumber": null,
                "certAuthority": "Cơ quan cấp giấy chứng nhận 02",
                "certIssuedDate": "2021-03-23",
                "certExpDate": null,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "area": null,
                "constructPolicyDoc": null,
                "buildingPermits": null,
                "asBuilt": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "appraisalFPFF": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "eligibleFPFF": null,
                "trafficConnect": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "enviProtectDoc": null,
                "numOfTanks": 33,
                "tankCapacity": 68812.65,
                "gasolineCapacity": 29894.09,
                "oilCapacity": 347009.36,
                "consumpPetrol": null,
                "consumpGasoline": null,
                "consumpOil": null,
                "level": null,
                "supplier": null,
                "hasStoreRecoverSellEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "hasIncidentRespEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "hasLightningProtectEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "eqptStatus": {
                    "code": "TESTED",
                    "name": "Đã kiểm định",
                    "objClass": "TestedOrUn",
                    "id": "32847eaa-cd79-48c0-9e18-d05a892479fd",
                    "createdAt": null
                },
                "safeDistance": {
                    "code": "STD",
                    "name": "Đảm bảo theo quy chuẩn",
                    "objClass": "StdOrNot",
                    "id": "65e7668f-3681-4929-82bb-58ef077c534c",
                    "createdAt": null
                },
                "safeDistanceList": null,
                "safeDoc": "http://safedoc.vn/sd.docx",
                "proj4112": {
                    "code": "PL1",
                    "name": "Giữ nguyên hiện trạng",
                    "objClass": "Proj4112",
                    "id": "9c6987b1-d9db-42b6-8940-ec549faf282e",
                    "createdAt": null
                },
                "id": "111b3418-873d-44da-e6e5-08d9372a27f8",
                "objectId": 9,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        595681.8218,
                        1249930.3794
                    ]
                },
                "updatedAt": "2021-06-24 23:07:26",
                "status": 1,
                "statusUpdAt": "2021-06-24 23:07:26",
                "createdAt": "2021-06-24 23:07:26"
            },
            {
                "code": "81300091096",
                "name": "Petrolimex - CH 13 (Lai Khê)",
                "abbrName": "PTCH13",
                "address": "Số 8 CMT8, P. Phú Thọ, Thủ Dầu Một ;",
                "ward": {
                    "code": "25846",
                    "name": "Phường Thới Hòa",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "e34f062d-3716-40a7-9309-3ed748fd4a74",
                    "createdAt": null
                },
                "district": {
                    "code": "721",
                    "name": "Bến Cát",
                    "nameEn": "Ben Cat",
                    "level": null,
                    "province": null,
                    "id": "a2aa86a2-956f-49ac-a7c6-8c8ab3be1f9d",
                    "createdAt": null
                },
                "legalRep": null,
                "phoneNumber": "0988331030",
                "email": "bf123@gmail.com",
                "economicSectors": [],
                "certStatus": {
                    "code": "NOT_CERT",
                    "name": "Chưa được cấp GCN đủ điều kiện",
                    "objClass": "CertOrNot",
                    "id": "aac8c1a4-bd6a-46a1-ac10-353d9521f4db",
                    "createdAt": null
                },
                "certNumber": "0084819832",
                "certAuthority": "Cơ quan cấp giấy chứng nhận 02",
                "certIssuedDate": "2021-03-22",
                "certExpDate": "2021-10-01",
                "inforCLUR": null,
                "usingLandPurpose": null,
                "area": null,
                "constructPolicyDoc": "alfwjr2roiw",
                "buildingPermits": null,
                "asBuilt": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "appraisalFPFF": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "eligibleFPFF": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "trafficConnect": null,
                "enviProtectDoc": "http://qoeiqprotect.vn/doc3.docx",
                "numOfTanks": 25,
                "tankCapacity": 45680.09,
                "gasolineCapacity": 88173.98,
                "oilCapacity": 19398.909,
                "consumpPetrol": 99.36,
                "consumpGasoline": 103.365,
                "consumpOil": 88.23,
                "level": null,
                "supplier": null,
                "hasStoreRecoverSellEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "hasIncidentRespEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "hasLightningProtectEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "eqptStatus": {
                    "code": "UNTESTED",
                    "name": "Chưa kiểm định",
                    "objClass": "TestedOrUn",
                    "id": "30f655c1-8d6a-4973-92ce-cd2bb000ea99",
                    "createdAt": null
                },
                "safeDistance": {
                    "code": "NOT_STD",
                    "name": "Không đảm bảo theo quy chuẩn",
                    "objClass": "StdOrNot",
                    "id": "9ce12677-515b-46a8-9720-f35b25ff5507",
                    "createdAt": null
                },
                "safeDistanceList": "điều kiện về khoảng cách an toàn 1",
                "safeDoc": null,
                "proj4112": {
                    "code": "PL1",
                    "name": "Giữ nguyên hiện trạng",
                    "objClass": "Proj4112",
                    "id": "9c6987b1-d9db-42b6-8940-ec549faf282e",
                    "createdAt": null
                },
                "id": "f699fdcd-eee2-4629-e6e1-08d9372a27f8",
                "objectId": 5,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        593954.9084999999,
                        1227293.6380000003
                    ]
                },
                "updatedAt": "2021-06-24 23:07:26",
                "status": 1,
                "statusUpdAt": "2021-06-24 23:07:26",
                "createdAt": "2021-06-24 23:07:26"
            },
            {
                "code": "81300091101",
                "name": "CN Phú Sang",
                "abbrName": null,
                "address": "145 Huỳnh Văn Cù, phường Phú Cường;",
                "ward": {
                    "code": "25825",
                    "name": "Xã Tân Hưng",
                    "nameEn": null,
                    "level": "Xã",
                    "district": null,
                    "id": "70bd5acb-31e3-43bf-a8f5-450c5633a8c0",
                    "createdAt": null
                },
                "district": {
                    "code": "719",
                    "name": "Bàu Bàng",
                    "nameEn": "Bau Bang",
                    "level": null,
                    "province": null,
                    "id": "b064969b-c8c8-497f-a5d3-c4ee58c5e04d",
                    "createdAt": null
                },
                "legalRep": null,
                "phoneNumber": null,
                "email": null,
                "economicSectors": [],
                "certStatus": {
                    "code": "CERT",
                    "name": "Đã được cấp GCN đủ điều kiện",
                    "objClass": "CertOrNot",
                    "id": "175f7152-d358-4544-bb8a-228eb33656ab",
                    "createdAt": null
                },
                "certNumber": null,
                "certAuthority": null,
                "certIssuedDate": "2021-03-24",
                "certExpDate": null,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "area": null,
                "constructPolicyDoc": null,
                "buildingPermits": null,
                "asBuilt": null,
                "appraisalFPFF": null,
                "eligibleFPFF": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "trafficConnect": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "enviProtectDoc": null,
                "numOfTanks": null,
                "tankCapacity": null,
                "gasolineCapacity": null,
                "oilCapacity": null,
                "consumpPetrol": null,
                "consumpGasoline": null,
                "consumpOil": null,
                "level": null,
                "supplier": null,
                "hasStoreRecoverSellEqpt": null,
                "hasIncidentRespEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "hasLightningProtectEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "eqptStatus": {
                    "code": "UNTESTED",
                    "name": "Chưa kiểm định",
                    "objClass": "TestedOrUn",
                    "id": "30f655c1-8d6a-4973-92ce-cd2bb000ea99",
                    "createdAt": null
                },
                "safeDistance": {
                    "code": "NOT_STD",
                    "name": "Không đảm bảo theo quy chuẩn",
                    "objClass": "StdOrNot",
                    "id": "9ce12677-515b-46a8-9720-f35b25ff5507",
                    "createdAt": null
                },
                "safeDistanceList": null,
                "safeDoc": null,
                "proj4112": {
                    "code": "PL2",
                    "name": "Chưa đảm bảo đủ điều kiện, mất an toàn",
                    "objClass": "Proj4112",
                    "id": "c5fa1e26-3f89-474e-addb-5a58c3e284d2",
                    "createdAt": null
                },
                "id": "15e89537-7694-42af-e6e6-08d9372a27f8",
                "objectId": 10,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        599061.8805999998,
                        1244547.4207000006
                    ]
                },
                "updatedAt": "2021-06-24 23:07:27",
                "status": 1,
                "statusUpdAt": "2021-06-24 23:07:27",
                "createdAt": "2021-06-24 23:07:27"
            },
            {
                "code": "81300091094",
                "name": "Kim Hương",
                "abbrName": "KH",
                "address": "Cụm công nghiệp Tân Bình, Phường Tân Bình",
                "ward": {
                    "code": "25828",
                    "name": "Xã Long Nguyên",
                    "nameEn": null,
                    "level": "Xã",
                    "district": null,
                    "id": "9e765755-48f6-4d7a-9521-75e83f95ac83",
                    "createdAt": null
                },
                "district": {
                    "code": "719",
                    "name": "Bàu Bàng",
                    "nameEn": "Bau Bang",
                    "level": null,
                    "province": null,
                    "id": "b064969b-c8c8-497f-a5d3-c4ee58c5e04d",
                    "createdAt": null
                },
                "legalRep": null,
                "phoneNumber": null,
                "email": null,
                "economicSectors": [],
                "certStatus": {
                    "code": "NOT_CERT",
                    "name": "Chưa được cấp GCN đủ điều kiện",
                    "objClass": "CertOrNot",
                    "id": "aac8c1a4-bd6a-46a1-ac10-353d9521f4db",
                    "createdAt": null
                },
                "certNumber": null,
                "certAuthority": "Cơ quan cấp giấy chứng nhận 02",
                "certIssuedDate": "2021-03-23",
                "certExpDate": null,
                "inforCLUR": null,
                "usingLandPurpose": "Nhà ở",
                "area": null,
                "constructPolicyDoc": "laoroiwor.,am",
                "buildingPermits": "alfkasoiwr",
                "asBuilt": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "appraisalFPFF": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "eligibleFPFF": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "trafficConnect": null,
                "enviProtectDoc": "http://qoeiqprotect.vn/doc1.docx",
                "numOfTanks": 5,
                "tankCapacity": 28787.16,
                "gasolineCapacity": 288919.28,
                "oilCapacity": 138794.87,
                "consumpPetrol": null,
                "consumpGasoline": null,
                "consumpOil": null,
                "level": null,
                "supplier": "Nhà cung cấp 02",
                "hasStoreRecoverSellEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "hasIncidentRespEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "hasLightningProtectEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "eqptStatus": {
                    "code": "UNTESTED",
                    "name": "Chưa kiểm định",
                    "objClass": "TestedOrUn",
                    "id": "30f655c1-8d6a-4973-92ce-cd2bb000ea99",
                    "createdAt": null
                },
                "safeDistance": {
                    "code": "NOT_STD",
                    "name": "Không đảm bảo theo quy chuẩn",
                    "objClass": "StdOrNot",
                    "id": "9ce12677-515b-46a8-9720-f35b25ff5507",
                    "createdAt": null
                },
                "safeDistanceList": "điều kiện về khoảng cách an toàn 2",
                "safeDoc": "http://safedoc.vn/sd.docx",
                "proj4112": {
                    "code": "PL2",
                    "name": "Chưa đảm bảo đủ điều kiện, mất an toàn",
                    "objClass": "Proj4112",
                    "id": "c5fa1e26-3f89-474e-addb-5a58c3e284d2",
                    "createdAt": null
                },
                "id": "6130c132-7bd0-4950-e6df-08d9372a27f8",
                "objectId": 3,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        587285.8296999997,
                        1240300.9554999992
                    ]
                },
                "updatedAt": "2021-06-24 23:07:25",
                "status": 1,
                "statusUpdAt": "2021-06-24 23:07:25",
                "createdAt": "2021-06-24 23:07:25"
            },
            {
                "code": "81300091098",
                "name": "Ngọc Hùng",
                "abbrName": null,
                "address": "Thửa đất số 1054, tờ bản đồ số 43, xã Long Nguyên, huyện Bàu Bàng, tỉnh Bình Dương",
                "ward": {
                    "code": "25828",
                    "name": "Xã Long Nguyên",
                    "nameEn": null,
                    "level": "Xã",
                    "district": null,
                    "id": "9e765755-48f6-4d7a-9521-75e83f95ac83",
                    "createdAt": null
                },
                "district": {
                    "code": "719",
                    "name": "Bàu Bàng",
                    "nameEn": "Bau Bang",
                    "level": null,
                    "province": null,
                    "id": "b064969b-c8c8-497f-a5d3-c4ee58c5e04d",
                    "createdAt": null
                },
                "legalRep": null,
                "phoneNumber": "0988331032",
                "email": null,
                "economicSectors": [],
                "certStatus": {
                    "code": "NOT_CERT",
                    "name": "Chưa được cấp GCN đủ điều kiện",
                    "objClass": "CertOrNot",
                    "id": "aac8c1a4-bd6a-46a1-ac10-353d9521f4db",
                    "createdAt": null
                },
                "certNumber": "1389819833",
                "certAuthority": null,
                "certIssuedDate": "2021-03-24",
                "certExpDate": "2021-04-13",
                "inforCLUR": null,
                "usingLandPurpose": null,
                "area": null,
                "constructPolicyDoc": null,
                "buildingPermits": null,
                "asBuilt": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "appraisalFPFF": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "eligibleFPFF": null,
                "trafficConnect": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "enviProtectDoc": null,
                "numOfTanks": 32,
                "tankCapacity": 8719.78,
                "gasolineCapacity": 734878.67,
                "oilCapacity": 498692.123,
                "consumpPetrol": 33.26,
                "consumpGasoline": 77.98,
                "consumpOil": 97.97,
                "level": null,
                "supplier": null,
                "hasStoreRecoverSellEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "hasIncidentRespEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "hasLightningProtectEqpt": null,
                "eqptStatus": {
                    "code": "UNTESTED",
                    "name": "Chưa kiểm định",
                    "objClass": "TestedOrUn",
                    "id": "30f655c1-8d6a-4973-92ce-cd2bb000ea99",
                    "createdAt": null
                },
                "safeDistance": {
                    "code": "STD",
                    "name": "Đảm bảo theo quy chuẩn",
                    "objClass": "StdOrNot",
                    "id": "65e7668f-3681-4929-82bb-58ef077c534c",
                    "createdAt": null
                },
                "safeDistanceList": "điều kiện về khoảng cách an toàn 3",
                "safeDoc": "https://safedoc.vn/sfdc.xlsx",
                "proj4112": {
                    "code": "PL3",
                    "name": "Cần cải tạo, nâng cấp",
                    "objClass": "Proj4112",
                    "id": "1b995616-12bf-4414-95fa-db70705b8ba3",
                    "createdAt": null
                },
                "id": "3458bcd0-0af4-43d7-e6e3-08d9372a27f8",
                "objectId": 7,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        588504.9845000003,
                        1238356.1582999993
                    ]
                },
                "updatedAt": "2021-06-24 23:07:26",
                "status": 1,
                "statusUpdAt": "2021-06-24 23:07:26",
                "createdAt": "2021-06-24 23:07:26"
            },
            {
                "code": "TEST",
                "name": "001 Test 13",
                "abbrName": "T",
                "address": "449 Yersin, P. Phú Cường, TP Thủ Dầu Một, Bình Dương Test",
                "ward": {
                    "code": "25744",
                    "name": "Phường Phú Lợi",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "db9e7bbb-3dc7-4759-9322-8f3c317511cd",
                    "createdAt": null
                },
                "district": {
                    "code": "718",
                    "name": "Thủ Dầu Một",
                    "nameEn": "Thu Dau Mot",
                    "level": null,
                    "province": null,
                    "id": "7dbf5d42-cf05-4b7e-b1d8-eb8f18cc8745",
                    "createdAt": null
                },
                "legalRep": null,
                "phoneNumber": "0987987987",
                "email": "ttn@gmail.com",
                "economicSectors": [],
                "certStatus": {
                    "code": "NOT_CERT",
                    "name": "Chưa được cấp GCN đủ điều kiện",
                    "objClass": "CertOrNot",
                    "id": "aac8c1a4-bd6a-46a1-ac10-353d9521f4db",
                    "createdAt": null
                },
                "certNumber": "1039803492",
                "certAuthority": "Cơ quan ban hành GCN 1",
                "certIssuedDate": "2021-01-15",
                "certExpDate": "2021-12-15",
                "inforCLUR": null,
                "usingLandPurpose": "Thổ cư",
                "area": null,
                "constructPolicyDoc": "cstr.policy.doc",
                "buildingPermits": "Giấy phép xây dựng 01",
                "asBuilt": null,
                "appraisalFPFF": null,
                "eligibleFPFF": null,
                "trafficConnect": null,
                "enviProtectDoc": null,
                "numOfTanks": 63,
                "tankCapacity": 1210.6,
                "gasolineCapacity": null,
                "oilCapacity": null,
                "consumpPetrol": 7.84,
                "consumpGasoline": 9.81,
                "consumpOil": 6.32,
                "level": null,
                "supplier": null,
                "hasStoreRecoverSellEqpt": null,
                "hasIncidentRespEqpt": null,
                "hasLightningProtectEqpt": null,
                "eqptStatus": null,
                "safeDistance": null,
                "safeDistanceList": "lsafoioijwr",
                "safeDoc": "https://safedoc.vn/sfdc.xlsx",
                "proj4112": null,
                "id": "0bab2ed1-e87b-4e4a-e6dd-08d9372a27f8",
                "objectId": 1,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        601041.0311000003,
                        1215055.5201999992
                    ]
                },
                "updatedAt": "2021-07-22 10:04:13",
                "status": 1,
                "statusUpdAt": "2021-06-24 23:07:24",
                "createdAt": "2021-06-24 23:07:24"
            },
            {
                "code": "81300091099",
                "name": "Anh Ngọc",
                "abbrName": null,
                "address": "211 ô 10 ấp 2 xã Tân Hưng;",
                "ward": {
                    "code": "25840",
                    "name": "Xã An Điền",
                    "nameEn": null,
                    "level": "Xã",
                    "district": null,
                    "id": "0a900d8e-a001-43a6-930d-e6281c42a1ee",
                    "createdAt": null
                },
                "district": {
                    "code": "721",
                    "name": "Bến Cát",
                    "nameEn": "Ben Cat",
                    "level": null,
                    "province": null,
                    "id": "a2aa86a2-956f-49ac-a7c6-8c8ab3be1f9d",
                    "createdAt": null
                },
                "legalRep": null,
                "phoneNumber": "0988331033",
                "email": null,
                "economicSectors": [],
                "certStatus": {
                    "code": "CERT",
                    "name": "Đã được cấp GCN đủ điều kiện",
                    "objClass": "CertOrNot",
                    "id": "175f7152-d358-4544-bb8a-228eb33656ab",
                    "createdAt": null
                },
                "certNumber": null,
                "certAuthority": "Cơ quan cấp giấy chứng nhận 01",
                "certIssuedDate": "2021-03-22",
                "certExpDate": null,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "area": null,
                "constructPolicyDoc": null,
                "buildingPermits": null,
                "asBuilt": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "appraisalFPFF": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "eligibleFPFF": null,
                "trafficConnect": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "enviProtectDoc": null,
                "numOfTanks": 12,
                "tankCapacity": 71119.9,
                "gasolineCapacity": 18706.63,
                "oilCapacity": 568394.54,
                "consumpPetrol": null,
                "consumpGasoline": null,
                "consumpOil": null,
                "level": null,
                "supplier": null,
                "hasStoreRecoverSellEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "hasIncidentRespEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "hasLightningProtectEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "eqptStatus": {
                    "code": "UNTESTED",
                    "name": "Chưa kiểm định",
                    "objClass": "TestedOrUn",
                    "id": "30f655c1-8d6a-4973-92ce-cd2bb000ea99",
                    "createdAt": null
                },
                "safeDistance": {
                    "code": "NOT_STD",
                    "name": "Không đảm bảo theo quy chuẩn",
                    "objClass": "StdOrNot",
                    "id": "9ce12677-515b-46a8-9720-f35b25ff5507",
                    "createdAt": null
                },
                "safeDistanceList": null,
                "safeDoc": "http://safedoc.vn/sd.docx",
                "proj4112": null,
                "id": "922a7436-ff95-4b8a-e6e4-08d9372a27f8",
                "objectId": 8,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        590609.6645,
                        1228526.9737
                    ]
                },
                "updatedAt": "2021-06-24 23:07:26",
                "status": 1,
                "statusUpdAt": "2021-06-24 23:07:26",
                "createdAt": "2021-06-24 23:07:26"
            },
            {
                "code": "81300091097",
                "name": "Hạnh Phúc (Bàu Bàng)",
                "abbrName": null,
                "address": "Số 698 Cách Mạng Tháng Tám, Khu 6, Phường Hiệp Thành, Thành phố Thủ Dầu Một,  tỉnh Bình Dương",
                "ward": {
                    "code": "25741",
                    "name": "Phường Hiệp Thành",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "6992624a-f444-4a5d-90e4-feab4564a958",
                    "createdAt": null
                },
                "district": {
                    "code": "718",
                    "name": "Thủ Dầu Một",
                    "nameEn": "Thu Dau Mot",
                    "level": null,
                    "province": null,
                    "id": "7dbf5d42-cf05-4b7e-b1d8-eb8f18cc8745",
                    "createdAt": null
                },
                "legalRep": null,
                "phoneNumber": "0988331031",
                "email": "bb154@gmail.com",
                "economicSectors": [],
                "certStatus": {
                    "code": "CERT",
                    "name": "Đã được cấp GCN đủ điều kiện",
                    "objClass": "CertOrNot",
                    "id": "175f7152-d358-4544-bb8a-228eb33656ab",
                    "createdAt": null
                },
                "certNumber": "7898982438",
                "certAuthority": null,
                "certIssuedDate": "2021-03-23",
                "certExpDate": "2021-05-03",
                "inforCLUR": null,
                "usingLandPurpose": null,
                "area": null,
                "constructPolicyDoc": null,
                "buildingPermits": null,
                "asBuilt": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "appraisalFPFF": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "eligibleFPFF": null,
                "trafficConnect": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "enviProtectDoc": null,
                "numOfTanks": 34,
                "tankCapacity": 71833.45,
                "gasolineCapacity": 288919.28,
                "oilCapacity": 34598.74,
                "consumpPetrol": 100.23,
                "consumpGasoline": 26.872,
                "consumpOil": 103.78,
                "level": null,
                "supplier": null,
                "hasStoreRecoverSellEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "hasIncidentRespEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "hasLightningProtectEqpt": null,
                "eqptStatus": {
                    "code": "TESTED",
                    "name": "Đã kiểm định",
                    "objClass": "TestedOrUn",
                    "id": "32847eaa-cd79-48c0-9e18-d05a892479fd",
                    "createdAt": null
                },
                "safeDistance": null,
                "safeDistanceList": "điều kiện về khoảng cách an toàn 2",
                "safeDoc": "http://safedoc.vn/sd.docx",
                "proj4112": {
                    "code": "PL2",
                    "name": "Chưa đảm bảo đủ điều kiện, mất an toàn",
                    "objClass": "Proj4112",
                    "id": "c5fa1e26-3f89-474e-addb-5a58c3e284d2",
                    "createdAt": null
                },
                "id": "2e2c8383-058b-42cd-e6e2-08d9372a27f8",
                "objectId": 6,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        599092.8184000002,
                        1216267.8772999998
                    ]
                },
                "updatedAt": "2021-06-24 23:07:26",
                "status": 1,
                "statusUpdAt": "2021-06-24 23:07:26",
                "createdAt": "2021-06-24 23:07:26"
            },
            {
                "code": "81300091095",
                "name": "Petrolimex - CH 15 (Trừ Văn Thố)",
                "abbrName": "PTCH15",
                "address": "Đường ĐT750, xã Trừ Văn Thố, huyện Bàu Bàng, tỉnh Bình Dương",
                "ward": {
                    "code": "25816",
                    "name": "Xã Trừ Văn Thố",
                    "nameEn": null,
                    "level": "Xã",
                    "district": null,
                    "id": "a6c0b103-571a-40e4-b930-ffb533eb24fd",
                    "createdAt": null
                },
                "district": {
                    "code": "719",
                    "name": "Bàu Bàng",
                    "nameEn": "Bau Bang",
                    "level": null,
                    "province": null,
                    "id": "b064969b-c8c8-497f-a5d3-c4ee58c5e04d",
                    "createdAt": null
                },
                "legalRep": null,
                "phoneNumber": "0988331029",
                "email": null,
                "economicSectors": [],
                "certStatus": {
                    "code": "CERT",
                    "name": "Đã được cấp GCN đủ điều kiện",
                    "objClass": "CertOrNot",
                    "id": "175f7152-d358-4544-bb8a-228eb33656ab",
                    "createdAt": null
                },
                "certNumber": null,
                "certAuthority": "Cơ quan cấp giấy chứng nhận 01",
                "certIssuedDate": "2021-03-24",
                "certExpDate": null,
                "inforCLUR": null,
                "usingLandPurpose": "Trồng trọt",
                "area": null,
                "constructPolicyDoc": "àoiwr",
                "buildingPermits": null,
                "asBuilt": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "appraisalFPFF": {
                    "code": "IMPL",
                    "name": "Đã thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "cc4ab445-97aa-4d0e-ac10-8a1b958e8c74",
                    "createdAt": null
                },
                "eligibleFPFF": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "trafficConnect": null,
                "enviProtectDoc": "http://qoeiqprotect.vn/doc2.docx",
                "numOfTanks": 10,
                "tankCapacity": 17633.11,
                "gasolineCapacity": 734878.67,
                "oilCapacity": 123789.264,
                "consumpPetrol": 9.81,
                "consumpGasoline": 6.32,
                "consumpOil": 7.84,
                "level": null,
                "supplier": null,
                "hasStoreRecoverSellEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "hasIncidentRespEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "hasLightningProtectEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "eqptStatus": {
                    "code": "TESTED",
                    "name": "Đã kiểm định",
                    "objClass": "TestedOrUn",
                    "id": "32847eaa-cd79-48c0-9e18-d05a892479fd",
                    "createdAt": null
                },
                "safeDistance": {
                    "code": "STD",
                    "name": "Đảm bảo theo quy chuẩn",
                    "objClass": "StdOrNot",
                    "id": "65e7668f-3681-4929-82bb-58ef077c534c",
                    "createdAt": null
                },
                "safeDistanceList": "điều kiện về khoảng cách an toàn 3",
                "safeDoc": "http://safedoc.vn/sd.docx",
                "proj4112": {
                    "code": "PL3",
                    "name": "Cần cải tạo, nâng cấp",
                    "objClass": "Proj4112",
                    "id": "1b995616-12bf-4414-95fa-db70705b8ba3",
                    "createdAt": null
                },
                "id": "b666864b-759b-452f-e6e0-08d9372a27f8",
                "objectId": 4,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        595992.7078,
                        1255030.2333000004
                    ]
                },
                "updatedAt": "2021-06-24 23:07:25",
                "status": 1,
                "statusUpdAt": "2021-06-24 23:07:25",
                "createdAt": "2021-06-24 23:07:25"
            },
            {
                "code": "81300091102",
                "name": "CN số 1 (Ngọc Hương)",
                "abbrName": null,
                "address": "Số 14 ĐT 750, tổ 6, ấp 3, xã Trừ Văn Thố, huyện Bàu Bàng, tỉnh Bình Dương",
                "ward": {
                    "code": "25816",
                    "name": "Xã Trừ Văn Thố",
                    "nameEn": null,
                    "level": "Xã",
                    "district": null,
                    "id": "a6c0b103-571a-40e4-b930-ffb533eb24fd",
                    "createdAt": null
                },
                "district": {
                    "code": "719",
                    "name": "Bàu Bàng",
                    "nameEn": "Bau Bang",
                    "level": null,
                    "province": null,
                    "id": "b064969b-c8c8-497f-a5d3-c4ee58c5e04d",
                    "createdAt": null
                },
                "legalRep": null,
                "phoneNumber": null,
                "email": null,
                "economicSectors": [],
                "certStatus": {
                    "code": "NOT_CERT",
                    "name": "Chưa được cấp GCN đủ điều kiện",
                    "objClass": "CertOrNot",
                    "id": "aac8c1a4-bd6a-46a1-ac10-353d9521f4db",
                    "createdAt": null
                },
                "certNumber": null,
                "certAuthority": null,
                "certIssuedDate": "2021-03-24",
                "certExpDate": null,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "area": null,
                "constructPolicyDoc": null,
                "buildingPermits": null,
                "asBuilt": null,
                "appraisalFPFF": null,
                "eligibleFPFF": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "trafficConnect": {
                    "code": "NOT_IMPL",
                    "name": "Chưa thực hiện",
                    "objClass": "ImplOrNot",
                    "id": "6716fc5c-a7e8-4b54-80bc-5aecaaf6c55e",
                    "createdAt": null
                },
                "enviProtectDoc": null,
                "numOfTanks": null,
                "tankCapacity": null,
                "gasolineCapacity": null,
                "oilCapacity": null,
                "consumpPetrol": null,
                "consumpGasoline": null,
                "consumpOil": null,
                "level": null,
                "supplier": null,
                "hasStoreRecoverSellEqpt": null,
                "hasIncidentRespEqpt": {
                    "code": "NO",
                    "name": "Không",
                    "objClass": "YesOrNo",
                    "id": "03db4547-0c20-428a-9207-be3f25e14d49",
                    "createdAt": null
                },
                "hasLightningProtectEqpt": {
                    "code": "YES",
                    "name": "Có",
                    "objClass": "YesOrNo",
                    "id": "0a811b72-5f9c-4879-8a00-9e476cd79cdf",
                    "createdAt": null
                },
                "eqptStatus": {
                    "code": "TESTED",
                    "name": "Đã kiểm định",
                    "objClass": "TestedOrUn",
                    "id": "32847eaa-cd79-48c0-9e18-d05a892479fd",
                    "createdAt": null
                },
                "safeDistance": null,
                "safeDistanceList": null,
                "safeDoc": "http://safedoc.vn/sd.docx",
                "proj4112": {
                    "code": "PL3",
                    "name": "Cần cải tạo, nâng cấp",
                    "objClass": "Proj4112",
                    "id": "1b995616-12bf-4414-95fa-db70705b8ba3",
                    "createdAt": null
                },
                "id": "a5d04ae4-ba7b-4d03-e6e7-08d9372a27f8",
                "objectId": 11,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        593984.6856000004,
                        1255105.227
                    ]
                },
                "updatedAt": "2021-06-24 23:07:27",
                "status": 1,
                "statusUpdAt": "2021-06-24 23:07:27",
                "createdAt": "2021-06-24 23:07:27"
            }
        ]
    }
}
export const dataExample2 = {
    "code": 0,
    "message": "Thành công",
    "data": {
        "modelCode": "PARENT",
        "statistical": [
            {
                "type": "Rules",
                "code": "APPROVE",
                "value": "Đã phê duyệt",
                "sum": 8
            },
            {
                "type": "Rules",
                "code": " NOT_APPROVE",
                "value": "Chưa phê duyệt",
                "sum": 0
            }
        ],
        "list": [
            {
                "name": "Chợ Đông Phú I",
                "code": "11.05.09",
                "address": "Thuận Giao,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25972",
                    "name": "Phường Thuận Giao",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "a12fbae9-06c2-4c09-be9e-0c3674b26777",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "WHOLE_MKT",
                    "name": "Chợ đầu mối",
                    "objClass": "Market",
                    "id": "bf2827fd-22ae-4054-ac8f-7013472b0049",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 9865,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 120,
                "kiot": 200,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "c9ae2248-12d5-4aae-b3f9-53b0df14e78b",
                "objectId": 20,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        604902.9417000003,
                        1212858.2623999994
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Lái Thiêu",
                "code": "11.05.03",
                "address": "Lái Thiêu,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25966",
                    "name": "Phường Lái Thiêu",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "8a64b12a-a43f-4d3e-90b6-2b17ae61ea2a",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "TRADI_MKT",
                    "name": "Chợ truyền thống",
                    "objClass": "Market",
                    "id": "3db44c94-6fa4-4a94-a80d-8697184d5c66",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 1667,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 250,
                "kiot": 20,
                "kind": {
                    "code": "HANG_I",
                    "name": "Hạng I",
                    "objClass": "Kind",
                    "id": "3182c4b7-c4de-460b-a78e-bb5e9e587e87",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "LOCAL",
                    "name": " Địa  phương",
                    "objClass": "ManagementRoles",
                    "id": "9e42bada-69c7-45c4-8a29-200cd93b5e85",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "D",
                    "name": "Xuống cấp",
                    "objClass": "MarketEqptStatus",
                    "id": "b066b6dc-5df8-4378-ab0c-05d51b51ae92",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "d9a4f6bd-af69-4e8a-a0ac-827ab2268453",
                "objectId": 16,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        603689.1977000004,
                        1205958.6587000005
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Thạnh Bình",
                "code": "11_05_02",
                "address": "An Thạnh,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25963",
                    "name": "Phường An Thạnh",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "05a483a8-98e2-4c76-b296-3d275094015d",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "TRADI_MKT",
                    "name": "Chợ truyền thống",
                    "objClass": "Market",
                    "id": "3db44c94-6fa4-4a94-a80d-8697184d5c66",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 2510,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 85,
                "kiot": 10,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": "Hoạt động lúc 3:00 AM",
                "id": "4d76676c-3220-4606-8ec5-a22e07b96519",
                "objectId": 15,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        603069.0755000003,
                        1212183.2937000003
                    ]
                },
                "updatedAt": "2021-07-22 14:45:21",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Đức Huy (Thông Dụng)",
                "code": "11.05.11",
                "address": "An Phú,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25975",
                    "name": "Phường An Phú",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "27ee6a7d-821a-4b7b-a37a-44c764938293",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "WHOLE_MKT",
                    "name": "Chợ đầu mối",
                    "objClass": "Market",
                    "id": "bf2827fd-22ae-4054-ac8f-7013472b0049",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 1100,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 35,
                "kiot": 20,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "02d4e33f-74e4-4075-95b9-749797e9f256",
                "objectId": 21,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        608627.7797999997,
                        1209549.5113999993
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Phú An",
                "code": "11.05.12",
                "address": "An Phú,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25975",
                    "name": "Phường An Phú",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "27ee6a7d-821a-4b7b-a37a-44c764938293",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "WHOLE_MKT",
                    "name": "Chợ đầu mối",
                    "objClass": "Market",
                    "id": "bf2827fd-22ae-4054-ac8f-7013472b0049",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 1400,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": null,
                "kiot": 10,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "7d2fbb75-8adc-4d92-9cab-f73e68e99a86",
                "objectId": 22,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        609326.2758,
                        1212807.8608999997
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Phú Lợi 1",
                "code": "CHOPHULOI1",
                "address": "Đường Phú Lợi",
                "district": {
                    "code": "718",
                    "name": "Thủ Dầu Một",
                    "nameEn": "Thu Dau Mot",
                    "level": null,
                    "province": null,
                    "id": "7dbf5d42-cf05-4b7e-b1d8-eb8f18cc8745",
                    "createdAt": null
                },
                "ward": {
                    "code": "25744",
                    "name": "Phường Phú Lợi",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "db9e7bbb-3dc7-4759-9322-8f3c317511cd",
                    "createdAt": null
                },
                "yearsActive": 0,
                "type": {
                    "code": "TRADI_MKT",
                    "name": "Chợ truyền thống",
                    "objClass": "Market",
                    "id": "3db44c94-6fa4-4a94-a80d-8697184d5c66",
                    "createdAt": null
                },
                "phoneNumber": "0909123456",
                "landArea": 0,
                "marketArea": 0,
                "inforCLUR": "",
                "usingLandPurpose": "",
                "staNumber": 0,
                "kiot": 0,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": null,
                "management": null,
                "nameofInvestor": "",
                "eqptStatus": {
                    "code": "D",
                    "name": "Xuống cấp",
                    "objClass": "MarketEqptStatus",
                    "id": "b066b6dc-5df8-4378-ab0c-05d51b51ae92",
                    "createdAt": null
                },
                "statusMarket": null,
                "revenue": 0,
                "rules": null,
                "note": "Mở cửa 4:00 AM",
                "id": "8556aae5-61b2-43f3-8505-08d94ce7cb24",
                "objectId": 39,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        602283.0661376903,
                        1215349.6251312366
                    ]
                },
                "updatedAt": "2021-07-23 17:31:59",
                "status": 1,
                "statusUpdAt": "2021-07-22 15:09:56",
                "createdAt": "2021-07-22 15:09:56"
            },
            {
                "name": "Chợ Bình Chuẩn",
                "code": "11.05.05",
                "address": "Bình Chuẩn,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25969",
                    "name": "Phường Bình Chuẩn",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "4dea101e-b525-462b-a795-bdeabc635e04",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "TRADI_MKT",
                    "name": "Chợ truyền thống",
                    "objClass": "Market",
                    "id": "3db44c94-6fa4-4a94-a80d-8697184d5c66",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 2000,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 220,
                "kiot": 20,
                "kind": {
                    "code": "HANG_II",
                    "name": "Hạng II",
                    "objClass": "Kind",
                    "id": "8accefb6-cbaa-4884-8737-daf45a638505",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "a23a47b9-0b5a-47ba-aab5-aa31ec179ca4",
                "objectId": 17,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        604472.2746000001,
                        1215572.7172999997
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Bình Phước B",
                "code": "11.05.06",
                "address": "Bình Chuẩn,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25969",
                    "name": "Phường Bình Chuẩn",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "4dea101e-b525-462b-a795-bdeabc635e04",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "TRADI_MKT",
                    "name": "Chợ truyền thống",
                    "objClass": "Market",
                    "id": "3db44c94-6fa4-4a94-a80d-8697184d5c66",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 1760,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 90,
                "kiot": null,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "b1538221-1f94-4448-83ae-59ca93daa707",
                "objectId": 18,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        606847.7424999997,
                        1214163.1377000008
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Phú Phong",
                "code": "11.05.07",
                "address": "Bình Chuẩn,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25969",
                    "name": "Phường Bình Chuẩn",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "4dea101e-b525-462b-a795-bdeabc635e04",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "WHOLE_MKT",
                    "name": "Chợ đầu mối",
                    "objClass": "Market",
                    "id": "bf2827fd-22ae-4054-ac8f-7013472b0049",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 1250,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 100,
                "kiot": 10,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "6b13710f-ee72-4e80-a430-bd6e8e64a60b",
                "objectId": 19,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        608196.5104999999,
                        1213515.0757
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            }
        ]
    }
}
export interface dataTable1 {
    dataChart: {
        time?: number;
        countRecordTotalTime?: number;
        dataLocal: {
            name: string;
            criterion: {
                nameCriterion: string;
                count: number
            }[]
        }[];
    }[]
    data: any[];

}

export const dataexample1 = {
    "code": 0,
    "message": "Thành công",
    "data": {
        "modelCode": "PARENT",
        "statistical": [
            {
                "type": "Kind",
                "code": "HANG_II",
                "value": "Hạng II",
                "sum": 1
            },
            {
                "type": "Kind",
                "code": "HANG_I",
                "value": "Hạng I",
                "sum": 1
            },
            {
                "type": "Kind",
                "code": "HANG_III",
                "value": "Hạng III",
                "sum": 7
            }
        ],
        "list": [
            {
                "name": "Chợ Đông Phú I",
                "code": "11.05.09",
                "address": "Thuận Giao,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "nam  e": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25972",
                    "name": "Phường Thuận Giao",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "a12fbae9-06c2-4c09-be9e-0c3674b26777",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "WHOLE_MKT",
                    "name": "Chợ đầu mối",
                    "objClass": "Market",
                    "id": "bf2827fd-22ae-4054-ac8f-7013472b0049",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 9865,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 120,
                "kiot": 200,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "c9ae2248-12d5-4aae-b3f9-53b0df14e78b",
                "objectId": 20,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        604902.9417000003,
                        1212858.2623999994
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Lái Thiêu",
                "code": "11.05.03",
                "address": "Lái Thiêu,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25966",
                    "name": "Phường Lái Thiêu",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "8a64b12a-a43f-4d3e-90b6-2b17ae61ea2a",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "TRADI_MKT",
                    "name": "Chợ truyền thống",
                    "objClass": "Market",
                    "id": "3db44c94-6fa4-4a94-a80d-8697184d5c66",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 1667,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 250,
                "kiot": 20,
                "kind": {
                    "code": "HANG_I",
                    "name": "Hạng I",
                    "objClass": "Kind",
                    "id": "3182c4b7-c4de-460b-a78e-bb5e9e587e87",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "LOCAL",
                    "name": " Địa  phương",
                    "objClass": "ManagementRoles",
                    "id": "9e42bada-69c7-45c4-8a29-200cd93b5e85",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "D",
                    "name": "Xuống cấp",
                    "objClass": "MarketEqptStatus",
                    "id": "b066b6dc-5df8-4378-ab0c-05d51b51ae92",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "d9a4f6bd-af69-4e8a-a0ac-827ab2268453",
                "objectId": 16,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        603689.1977000004,
                        1205958.6587000005
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Thạnh Bình",
                "code": "11_05_02",
                "address": "An Thạnh,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25963",
                    "name": "Phường An Thạnh",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "05a483a8-98e2-4c76-b296-3d275094015d",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "TRADI_MKT",
                    "name": "Chợ truyền thống",
                    "objClass": "Market",
                    "id": "3db44c94-6fa4-4a94-a80d-8697184d5c66",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 2510,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 85,
                "kiot": 10,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": "Hoạt động lúc 3:00 AM",
                "id": "4d76676c-3220-4606-8ec5-a22e07b96519",
                "objectId": 15,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        603069.0755000003,
                        1212183.2937000003
                    ]
                },
                "updatedAt": "2021-07-22 14:45:21",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Đức Huy (Thông Dụng)",
                "code": "11.05.11",
                "address": "An Phú,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25975",
                    "name": "Phường An Phú",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "27ee6a7d-821a-4b7b-a37a-44c764938293",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "WHOLE_MKT",
                    "name": "Chợ đầu mối",
                    "objClass": "Market",
                    "id": "bf2827fd-22ae-4054-ac8f-7013472b0049",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 1100,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 35,
                "kiot": 20,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "02d4e33f-74e4-4075-95b9-749797e9f256",
                "objectId": 21,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        608627.7797999997,
                        1209549.5113999993
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Phú An",
                "code": "11.05.12",
                "address": "An Phú,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25975",
                    "name": "Phường An Phú",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "27ee6a7d-821a-4b7b-a37a-44c764938293",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "WHOLE_MKT",
                    "name": "Chợ đầu mối",
                    "objClass": "Market",
                    "id": "bf2827fd-22ae-4054-ac8f-7013472b0049",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 1400,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": null,
                "kiot": 10,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "7d2fbb75-8adc-4d92-9cab-f73e68e99a86",
                "objectId": 22,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        609326.2758,
                        1212807.8608999997
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Phú Lợi 1",
                "code": "CHOPHULOI1",
                "address": "Đường Phú Lợi",
                "district": {
                    "code": "718",
                    "name": "Thủ Dầu Một",
                    "nameEn": "Thu Dau Mot",
                    "level": null,
                    "province": null,
                    "id": "7dbf5d42-cf05-4b7e-b1d8-eb8f18cc8745",
                    "createdAt": null
                },
                "ward": {
                    "code": "25744",
                    "name": "Phường Phú Lợi",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "db9e7bbb-3dc7-4759-9322-8f3c317511cd",
                    "createdAt": null
                },
                "yearsActive": 0,
                "type": {
                    "code": "TRADI_MKT",
                    "name": "Chợ truyền thống",
                    "objClass": "Market",
                    "id": "3db44c94-6fa4-4a94-a80d-8697184d5c66",
                    "createdAt": null
                },
                "phoneNumber": "0909123456",
                "landArea": 0,
                "marketArea": 0,
                "inforCLUR": "",
                "usingLandPurpose": "",
                "staNumber": 0,
                "kiot": 0,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": null,
                "management": null,
                "nameofInvestor": "",
                "eqptStatus": {
                    "code": "D",
                    "name": "Xuống cấp",
                    "objClass": "MarketEqptStatus",
                    "id": "b066b6dc-5df8-4378-ab0c-05d51b51ae92",
                    "createdAt": null
                },
                "statusMarket": null,
                "revenue": 0,
                "rules": null,
                "note": "Mở cửa 4:00 AM",
                "id": "8556aae5-61b2-43f3-8505-08d94ce7cb24",
                "objectId": 39,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        602283.0661376903,
                        1215349.6251312366
                    ]
                },
                "updatedAt": "2021-07-23 17:31:59",
                "status": 1,
                "statusUpdAt": "2021-07-22 15:09:56",
                "createdAt": "2021-07-22 15:09:56"
            },
            {
                "name": "Chợ Bình Chuẩn",
                "code": "11.05.05",
                "address": "Bình Chuẩn,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25969",
                    "name": "Phường Bình Chuẩn",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "4dea101e-b525-462b-a795-bdeabc635e04",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "TRADI_MKT",
                    "name": "Chợ truyền thống",
                    "objClass": "Market",
                    "id": "3db44c94-6fa4-4a94-a80d-8697184d5c66",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 2000,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 220,
                "kiot": 20,
                "kind": {
                    "code": "HANG_II",
                    "name": "Hạng II",
                    "objClass": "Kind",
                    "id": "8accefb6-cbaa-4884-8737-daf45a638505",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "a23a47b9-0b5a-47ba-aab5-aa31ec179ca4",
                "objectId": 17,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        604472.2746000001,
                        1215572.7172999997
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Bình Phước B",
                "code": "11.05.06",
                "address": "Bình Chuẩn,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25969",
                    "name": "Phường Bình Chuẩn",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "4dea101e-b525-462b-a795-bdeabc635e04",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "TRADI_MKT",
                    "name": "Chợ truyền thống",
                    "objClass": "Market",
                    "id": "3db44c94-6fa4-4a94-a80d-8697184d5c66",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 1760,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 90,
                "kiot": null,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "b1538221-1f94-4448-83ae-59ca93daa707",
                "objectId": 18,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        606847.7424999997,
                        1214163.1377000008
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            },
            {
                "name": "Chợ Phú Phong",
                "code": "11.05.07",
                "address": "Bình Chuẩn,  Thành phố Thuận An",
                "district": {
                    "code": "725",
                    "name": "Thuận An",
                    "nameEn": "Thuan An",
                    "level": null,
                    "province": null,
                    "id": "c561859f-0833-44fb-b74d-90af36b4912d",
                    "createdAt": null
                },
                "ward": {
                    "code": "25969",
                    "name": "Phường Bình Chuẩn",
                    "nameEn": null,
                    "level": "Phường",
                    "district": null,
                    "id": "4dea101e-b525-462b-a795-bdeabc635e04",
                    "createdAt": null
                },
                "yearsActive": null,
                "type": {
                    "code": "WHOLE_MKT",
                    "name": "Chợ đầu mối",
                    "objClass": "Market",
                    "id": "bf2827fd-22ae-4054-ac8f-7013472b0049",
                    "createdAt": null
                },
                "phoneNumber": null,
                "landArea": null,
                "marketArea": 1250,
                "inforCLUR": null,
                "usingLandPurpose": null,
                "staNumber": 100,
                "kiot": 10,
                "kind": {
                    "code": "HANG_III",
                    "name": "Hạng III",
                    "objClass": "Kind",
                    "id": "66f74628-01d2-4f3f-874f-7f987787060e",
                    "createdAt": null
                },
                "managementRoles": {
                    "code": "PRIVATE",
                    "name": " Tư  nhân",
                    "objClass": "ManagementRoles",
                    "id": "ded86c05-7eb7-4c4c-ba5f-57838a7b66db",
                    "createdAt": null
                },
                "management": {
                    "code": "BPC",
                    "name": "UBND huyện",
                    "objClass": "Management",
                    "id": "c3a47d91-2a63-4f08-90e1-e9fea7cc58df",
                    "createdAt": null
                },
                "nameofInvestor": null,
                "eqptStatus": {
                    "code": "G",
                    "name": "Tốt",
                    "objClass": "MarketEqptStatus",
                    "id": "c9d72968-cf32-4109-9dbb-5631a1386ffd",
                    "createdAt": null
                },
                "statusMarket": {
                    "code": "ACTI",
                    "name": "Hoạt động",
                    "objClass": "MarketStatus",
                    "id": "df3e852b-e959-4033-b3df-0b325b367b6c",
                    "createdAt": null
                },
                "revenue": null,
                "rules": {
                    "code": "APPROVE",
                    "name": "Đã phê duyệt",
                    "objClass": "Rules",
                    "id": "1ac75a0b-9b6b-4d82-895c-a34b42addce2",
                    "createdAt": null
                },
                "note": null,
                "id": "6b13710f-ee72-4e80-a430-bd6e8e64a60b",
                "objectId": 19,
                "shape": {
                    "type": "Point",
                    "coordinates": [
                        608196.5104999999,
                        1213515.0757
                    ]
                },
                "updatedAt": "2021-07-16 10:41:31",
                "status": 1,
                "statusUpdAt": "2021-07-16 10:41:24",
                "createdAt": "2021-07-16 10:41:17"
            }
        ]
    }
}

//     dataChart: [{
//         time: 2018,
//         countRecordTotalTime: 12,
//         dataLocal: [{
//             name: "Xã Tân Long",
//             criterion: [{
//                 nameCriterion: "Tiêu Chí A",
//                 count: 3
//             },
//             {
//                 nameCriterion: "Tiêu Chí B",
//                 count: 4
//             },
//             {
//                 nameCriterion: "Tiêu Chí C",
//                 count: 4
//             }]
//         },
//         {
//             name: "Xã Tân Mỹ A",
//             criterion: [{
//                 nameCriterion: "Tiêu Chí A",
//                 count: 4
//             },
//             {
//                 nameCriterion: "Tiêu Chí B",
//                 count: 2
//             },
//             {
//                 nameCriterion: "Tiêu Chí C",
//                 count: 4
//             }]
//         }]
//     },
//     {
//         time: 2019,
//         countRecordTotalTime: 15,
//         dataLocal: [{
//             name: "Xã Tân Long",
//             criterion: [{
//                 nameCriterion: "Tiêu Chí A",
//                 count: 3
//             },
//             {
//                 nameCriterion: "Tiêu Chí B",
//                 count: 4
//             }]
//         },
//         {
//             name: "Xã Tân Mỹ A",
//             criterion: [{
//                 nameCriterion: "Tiêu Chí A",
//                 count: 4
//             },
//             {
//                 nameCriterion: "Tiêu Chí B",
//                 count: 2
//             }]
//         }]
//     }

//     ],
//     data: [
//         { name: "Cụm công nghiệp", phonenumber: 123123123 },
//         { name: "Khu công nghiệp", phonenumber: 123123123 },
//         { name: "Trung tâm thương mại", phonenumber: 123123123 },
//         { name: "Siêu thị", phonenumber: 123123123 },
//         { name: "Chợ", phonenumber: 123123123 },
//         { name: "Cụm công nghiệp", phonenumber: 123123123 },
//         { name: "Khu công nghiệp", phonenumber: 123123123 },
//         { name: "Trung tâm thương mại", phonenumber: 123123123 },
//         { name: "Siêu thị", phonenumber: 123123123 },
//         { name: "Chợ", phonenumber: 123123123 },
//         { name: "Cụm công nghiệp", phonenumber: 123123123 },
//         { name: "Khu công nghiệp", phonenumber: 123123123 },
//         { name: "Trung tâm thương mại", phonenumber: 123123123 },
//         { name: "Siêu thị", phonenumber: 123123123 },
//         { name: "Chợ", phonenumber: 123123123 },
//         { name: "Cụm công nghiệp", phonenumber: 123123123 },
//         { name: "Khu công nghiệp", phonenumber: 123123123 },
//         { name: "Trung tâm thương mại", phonenumber: 123123123 },
//         { name: "Siêu thị", phonenumber: 123123123 },
//         { name: "Chợ", phonenumber: 123123123 },
//     ]
// }


export const layerName: layer[] = [
    { name: "Cụm công nghiệp", nameEn: "" },
    { name: "Khu công nghiệp", nameEn: "" },
    { name: "Trung tâm thương mại", nameEn: "" },
    { name: "Siêu thị", nameEn: "" },
    { name: "Chợ", nameEn: "" },
    { name: "Hội, hiệp hội", nameEn: "" },
    { name: "Hợp tác xã", nameEn: "" },
    { name: "Trạm xăng, dầu", nameEn: "" },
    { name: "Cửa hàng tiện lợi", nameEn: "" },
    { name: "Cửa hàng bán lẻ", nameEn: "" },
    { name: "Cơ sở sản xuất nhỏ, lẻ", nameEn: "" },
    { name: "DN vật liệu nổ công nghiệp", nameEn: "" },
    { name: "Cửa hàng LPG/LNG/CNG", nameEn: "" },
    { name: "Trạm cấp LPG/LNG/CNG", nameEn: "" },
    { name: "DN sản xuất hóa chất", nameEn: "" },
    { name: "DN kinh doanh hóa chất", nameEn: "" },
    { name: "DN sản xuất rượu thủ công", nameEn: "" },
    { name: "DN sản xuất rượu công nghiệp", nameEn: "" },
    { name: "DN hoạt động điện lực dưới 3MW", nameEn: "" },
    { name: "DN hoạt động điện lực phân phối", nameEn: "" },
    { name: "DN hoạt động điện lực bán lẻ", nameEn: "" },
    { name: "DN sản xuất công nghiệp hỗ trợ", nameEn: "" },
    { name: "VPĐD thương nhân nước ngoài", nameEn: "" },
    { name: "Tổ chức kinh tế có vốn nước ngoài", nameEn: "" },
    { name: "Cơ sở bán lẻ có vốn nước ngoài", nameEn: "" },
    { name: "Tổng kho xăng dầu", nameEn: "" },
    { name: "Kho xăng dầu", nameEn: "" },
    { name: "Đại lý kinh doanh xăng dầu", nameEn: "" },
    { name: "Cửa hàng xăng dầu", nameEn: "" },
    { name: "Kho khí LPG/LNG/CNG", nameEn: "" },
    { name: "DN sản xuất thuốc lá", nameEn: "" },
    { name: "DN kinh doanh thuốc lá", nameEn: "" },
    { name: "DN kinh doanh rượu", nameEn: "" },
    { name: "DN kinh doanh khí", nameEn: "" },
    { name: "DN xúc tiến thương mại", nameEn: "" },
    { name: "DN bán hàng đa cấp", nameEn: "" },
    { name: "DN thương mại điện tử", nameEn: "" },
    { name: "Sàn thương mại điện tử", nameEn: "" },
    { name: "Nguyên vật liệu dùng sản xuất", nameEn: "" },
    { name: "Nguyên vật liệu dùng tiêu dùng", nameEn: "" },
]

export const districtName: districtNames[] = [
    { name: "Thành phố Dĩ An", id2: "724", nameEn: "" },
    { name: "Huyện Dầu Tiếng", id2: "720", nameEn: "" },
    { name: "Thành phố Thuận An", id2: "725", nameEn: "" },
    { name: "Thị xã Bến Cát", id2: "721", nameEn: "" },
    { name: "Thành phố Thủ Dầu Một", id2: "718", nameEn: "" },
    { name: "Huyện Phú Giáo", id2: "722", nameEn: "" },
    { name: "Huyện Bắc Tân Uyên", id2: "726", nameEn: "" },
    { name: "Huyện Bàu Bàng", id2: "719", nameEn: "" },
    { name: "Thị xã Tân Uyên", id2: "723", nameEn: "" },
]

export const wardName: wardNames[] = [
    { name: "Xã Trừ Văn Thố", id2: "719", id3: "25816", nameEn: "" },
    { name: "Xã Cây Trường II", id2: "719", id3: "25819", nameEn: "" },
    { name: "Xã Định An", id2: "720", id3: "25789", nameEn: "" },
    { name: "Phường An Thạnh", id2: "725", id3: "25963", nameEn: "" },
    { name: "Phường Hiệp An", id2: "718", id3: "25768", nameEn: "" },
    { name: "Phường Tân Định", id2: "721", id3: "25852", nameEn: "" },
    { name: "Xã An Tây", id2: "721", id3: "25843", nameEn: "" },
    { name: "Xã Định Hiệp", id2: "720", id3: "25798", nameEn: "" },
    { name: "Xã Hưng Hòa", id2: "719", id3: "25831", nameEn: "" },
    { name: "Xã Phú An", id2: "721", id3: "25855", nameEn: "" },
    { name: "Xã An Sơn", id2: "725", id3: "25981", nameEn: "" },
    { name: "Phường Thái Hòa", id2: "723", id3: "25939", nameEn: "" },
    { name: "Phường An Phú", id2: "725", id3: "25975", nameEn: "" },
    { name: "Xã Thạnh Hội", id2: "723", id3: "25937", nameEn: "" },
    { name: "Phường Tân Bình", id2: "724", id3: "25945", nameEn: "" },
    { name: "Phường Hiệp Thành", id2: "718", id3: "25741", nameEn: "" },
    { name: "Xã Lai Hưng", id2: "719", id3: "25834", nameEn: "" },
    { name: "Phường Định Hoà", id2: "718", id3: "25759", nameEn: "" },
    { name: "Phường Bình Nhâm", id2: "725", id3: "25984", nameEn: "" },
    { name: "Phường Phú Mỹ", id2: "718", id3: "25762", nameEn: "" },
    { name: "Phường Vĩnh Phú", id2: "725", id3: "25990", nameEn: "" },
    { name: "Phường Hưng Định", id2: "725", id3: "25978", nameEn: "" },
    { name: "Phường Phú Lợi", id2: "718", id3: "25744", nameEn: "" },
    { name: "Phường Tân Hiệp", id2: "723", id3: "25920", nameEn: "" },
    { name: "Phường Bình Hòa", id2: "725", id3: "25987", nameEn: "" },
    { name: "Xã Phước Sang", id2: "722", id3: "25864", nameEn: "" },
    { name: "Phường Bình Chuẩn", id2: "725", id3: "25969", nameEn: "" },
    { name: "Phường Thuận Giao", id2: "725", id3: "25972", nameEn: "" },
    { name: "Phường Tân Phước Khánh", id2: "723", id3: "25891", nameEn: "" },
    { name: "Xã Thanh Tuyền", id2: "720", id3: "25810", nameEn: "" },
    { name: "Phường Tân Đông Hiệp", id2: "724", id3: "25948", nameEn: "" },
    { name: "Phường Phú Tân", id2: "718", id3: "25763", nameEn: "" },
    { name: "Phường Tân Vĩnh Hiệp", id2: "723", id3: "25933", nameEn: "" },
    { name: "Xã Bạch Đằng", id2: "723", id3: "25930", nameEn: "" },
    { name: "Phường Thạnh Phước", id2: "723", id3: "25936", nameEn: "" },
    { name: "Phường Dĩ An", id2: "724", id3: "25942", nameEn: "" },
    { name: "Phường Bình An", id2: "724", id3: "25951", nameEn: "" },
    { name: "Phường Hoà Phú", id2: "718", id3: "25760", nameEn: "" },
    { name: "Phường Khánh Bình", id2: "723", id3: "25921", nameEn: "" },
    { name: "Phường Chánh Mỹ", id2: "718", id3: "25774", nameEn: "" },
    { name: "Phường Bình Thắng", id2: "724", id3: "25954", nameEn: "" },
    { name: "Phường Tương Bình Hiệp", id2: "718", id3: "25771", nameEn: "" },
    { name: "Phường Tân An", id2: "718", id3: "25765", nameEn: "" },
    { name: "Phường Phú Thọ", id2: "718", id3: "25753", nameEn: "" },
    { name: "Phường Chánh Nghĩa", id2: "718", id3: "25756", nameEn: "" },
    { name: "Phường Phú Chánh", id2: "723", id3: "25924", nameEn: "" },
    { name: "Xã An Điền", id2: "721", id3: "25840", nameEn: "" },
    { name: "Xã Định Thành", id2: "720", id3: "25795", nameEn: "" },
    { name: "Phường Mỹ Phước", id2: "721", id3: "25813", nameEn: "" },
    { name: "Phường Phú Hòa", id2: "718", id3: "25750", nameEn: "" },
    { name: "Xã An Lập", id2: "720", id3: "25801", nameEn: "" },
    { name: "Phường Hòa Lợi", id2: "721", id3: "25849", nameEn: "" },
    { name: "Xã Đất Cuốc", id2: "726", id3: "25907", nameEn: "" },
    { name: "Xã Tân Hiệp", id2: "722", id3: "25873", nameEn: "" },
    { name: "Xã Long Hoà", id2: "720", id3: "25792", nameEn: "" },
    { name: "Phường Phú Cường", id2: "718", id3: "25747", nameEn: "" },
    { name: "Xã Tam Lập", id2: "722", id3: "25876", nameEn: "" },
    { name: "Xã An Long", id2: "722", id3: "25867", nameEn: "" },
    { name: "Xã Tân Lập", id2: "726", id3: "25903", nameEn: "" },
    { name: "Xã Minh Tân", id2: "720", id3: "25786", nameEn: "" },
    { name: "Thị trấn Tân Thành", id2: "726", id3: "25906", nameEn: "" },
    { name: "Phường Chánh Phú Hòa", id2: "721", id3: "25837", nameEn: "" },
    { name: "Xã Hiếu Liêm", id2: "726", id3: "25908", nameEn: "" },
    { name: "Xã Vĩnh Hoà", id2: "722", id3: "25882", nameEn: "" },
    { name: "Xã Long Tân", id2: "720", id3: "25804", nameEn: "" },
    { name: "Xã Minh Thạnh", id2: "720", id3: "25783", nameEn: "" },
    { name: "Phường Uyên Hưng", id2: "723", id3: "25888", nameEn: "" },
    { name: "Phường An Bình", id2: "724", id3: "25960", nameEn: "" },
    { name: "Thị trấn Dầu Tiếng", id2: "720", id3: "25777", nameEn: "" },
    { name: "Xã Tân Định", id2: "726", id3: "25894", nameEn: "" },
    { name: "Xã An Linh", id2: "722", id3: "25861", nameEn: "" },
    { name: "Xã Phước Hoà", id2: "722", id3: "25885", nameEn: "" },
    { name: "Phường Lái Thiêu", id2: "725", id3: "25966", nameEn: "" },
    { name: "Phường Thới Hòa", id2: "721", id3: "25846", nameEn: "" },
    { name: "Xã Bình Mỹ", id2: "726", id3: "25897", nameEn: "" },
    { name: "Xã Thanh An", id2: "720", id3: "25807", nameEn: "" },
    { name: "Thị trấn Phước Vĩnh", id2: "722", id3: "25858", nameEn: "" },
    { name: "Xã An Bình", id2: "722", id3: "25870", nameEn: "" },
    { name: "Xã Minh Hoà", id2: "720", id3: "25780", nameEn: "" },
    { name: "Thị trấn Lai Uyên", id2: "719", id3: "25822", nameEn: "" },
    { name: "Xã Lạc An", id2: "726", id3: "25909", nameEn: "" },
    { name: "Xã Tân Bình", id2: "726", id3: "25900", nameEn: "" },
    { name: "Xã Long Nguyên", id2: "719", id3: "25828", nameEn: "" },
    { name: "Xã Tân Hưng", id2: "719", id3: "25825", nameEn: "" },
    { name: "Xã An Thái", id2: "722", id3: "25865", nameEn: "" },
    { name: "Phường Vĩnh Tân", id2: "723", id3: "25912", nameEn: "" },
    { name: "Xã Tân Long", id2: "722", id3: "25879", nameEn: "" },
    { name: "Xã Thường Tân", id2: "726", id3: "25927", nameEn: "" },
    { name: "Phường Hội Nghĩa", id2: "723", id3: "25915", nameEn: "" },
    { name: "Xã Tân Mỹ", id2: "726", id3: "25918", nameEn: "" },
    { name: "Phường Đông Hòa", id2: "724", id3: "25957", nameEn: "" }
]