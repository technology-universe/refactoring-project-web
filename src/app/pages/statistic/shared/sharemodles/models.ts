export interface dataCreateApi {
	objClassCode: string,
	objClassSubCode: string,
	timeType: string,
	year: number,
	quarter: number,
	month: number,
	fromDate: string,
	toDate: string,
	districtCode: string,
	wardCode: string,
	criteriaCode: string
}
export interface criteria {
	code: string,
	name: string,
	values: [
		{
			code: string,
			name: string
		}
	]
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
export interface dataPBDoc {
	static: any,
	cri: string,
	type: string,
	title: string,
	data: {
		titleTemplate: string,
	structure: {
		times: [
			{
				code: string,
				name: string
			}
		],
		departments: [
			{
				code: string,
				name: string
			}
		],
		criteria: {
			code: string,
			name: string,
			values: [
				{
					code: string,
					name: string
				}
			]
		}
	},
	statistic: [
		{
			code: string,
			value: 0
		}
	]
	}
}
export interface statisticPBCert {
	timeType: string,
	year: number,
	quarter: number,
	month: number,
	fromDate: string,
	toDate: string,
	departmentCode: string,
	criteriaCode: string,
	objClassCode:string,
	objClassSubCode:string,
}
export interface statisticPBDoc{
	timeType: string,
	year: number,
	quarter: number,
	month: number,
	fromDate: string,
	toDate: string,
	departmentCode: string,
	criteriaCode: string,
	admstrProcedCode: string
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
export const dataexample1 = {
	"code": 0,
	"message": "Thành công",
	"data": {
		"title": "Thống kê số lượng cửa hàng xăng dầu theo quý, quận/huyện, tiêu chí trong năm 2021",
		"structure": {
			"objClass": {
				"name": "Cửa hàng xăng dầu",
				"code": "PetrolStation",
				"subCode": null
			},
			"times": [
				{
					"name": "Quý 1/2021",
					"code": "20211"
				},
				{
					"name": "Quý 2/2021",
					"code": "20212"
				},
				{
					"name": "Quý 3/2021",
					"code": "20213"
				},
				{
					"name": "Quý 4/2021",
					"code": "20214"
				}
			],
			"districts": [
				{
					"name": "Thủ Dầu Một",
					"code": "718",
					"wards": null
				},
				{
					"name": "Bàu Bàng",
					"code": "719",
					"wards": null
				},
				{
					"name": "Dầu Tiếng",
					"code": "720",
					"wards": null
				},
				{
					"name": "Bến Cát",
					"code": "721",
					"wards": null
				},
				{
					"name": "Phú Giáo",
					"code": "722",
					"wards": null
				},
				{
					"name": "Tân Uyên",
					"code": "723",
					"wards": null
				},
				{
					"name": "Dĩ An",
					"code": "724",
					"wards": null
				},
				{
					"name": "Thuận An",
					"code": "725",
					"wards": null
				},
				{
					"name": "Bắc Tân Uyên",
					"code": "726",
					"wards": null
				}
			],
			"criteria": {
				"name": "Tình trạng cấp GCN đủ điều kiện",
				"code": "CertStatus",
				"values": [
					{
						"name": "Chưa được cấp GCN đủ điều kiện",
						"code": "NOT_CERT"
					},
					{
						"name": "Đã được cấp GCN đủ điều kiện",
						"code": "CERT"
					}
				]
			}
		},
		"statistic": [
			{
				"code": "20211_718_CERT",
				"value": 11
			},
			{
				"code": "20211_718_NOT_CERT",
				"value": 8
			},
			{
				"code": "20211_719_CERT",
				"value": 7
			},
			{
				"code": "20211_719_NOT_CERT",
				"value": 7
			},
			{
				"code": "20211_720_CERT",
				"value": 0
			},
			{
				"code": "20211_720_NOT_CERT",
				"value": 0
			},
			{
				"code": "20211_721_CERT",
				"value": 3
			},
			{
				"code": "20211_721_NOT_CERT",
				"value": 3
			},
			{
				"code": "20211_722_CERT",
				"value": 5
			},
			{
				"code": "20211_722_NOT_CERT",
				"value": 5
			},
			{
				"code": "20211_723_CERT",
				"value": 10
			},
			{
				"code": "20211_723_NOT_CERT",
				"value": 10
			},
			{
				"code": "20211_724_CERT",
				"value": 9
			},
			{
				"code": "20211_724_NOT_CERT",
				"value": 9
			},
			{
				"code": "20211_725_CERT",
				"value": 5
			},
			{
				"code": "20211_725_NOT_CERT",
				"value": 5
			},
			{
				"code": "20211_726_CERT",
				"value": 4
			},
			{
				"code": "20211_726_NOT_CERT",
				"value": 4
			},
			{
				"code": "20212_718_CERT",
				"value": 11
			},
			{
				"code": "20212_718_NOT_CERT",
				"value": 8
			},
			{
				"code": "20212_719_CERT",
				"value": 7
			},
			{
				"code": "20212_719_NOT_CERT",
				"value": 7
			},
			{
				"code": "20212_720_CERT",
				"value": 0
			},
			{
				"code": "20212_720_NOT_CERT",
				"value": 0
			},
			{
				"code": "20212_721_CERT",
				"value": 3
			},
			{
				"code": "20212_721_NOT_CERT",
				"value": 3
			},
			{
				"code": "20212_722_CERT",
				"value": 5
			},
			{
				"code": "20212_722_NOT_CERT",
				"value": 5
			},
			{
				"code": "20212_723_CERT",
				"value": 10
			},
			{
				"code": "20212_723_NOT_CERT",
				"value": 10
			},
			{
				"code": "20212_724_CERT",
				"value": 9
			},
			{
				"code": "20212_724_NOT_CERT",
				"value": 9
			},
			{
				"code": "20212_725_CERT",
				"value": 5
			},
			{
				"code": "20212_725_NOT_CERT",
				"value": 5
			},
			{
				"code": "20212_726_CERT",
				"value": 4
			},
			{
				"code": "20212_726_NOT_CERT",
				"value": 4
			},
			{
				"code": "20213_718_CERT",
				"value": 11
			},
			{
				"code": "20213_718_NOT_CERT",
				"value": 8
			},
			{
				"code": "20213_719_CERT",
				"value": 7
			},
			{
				"code": "20213_719_NOT_CERT",
				"value": 7
			},
			{
				"code": "20213_720_CERT",
				"value": 0
			},
			{
				"code": "20213_720_NOT_CERT",
				"value": 0
			},
			{
				"code": "20213_721_CERT",
				"value": 3
			},
			{
				"code": "20213_721_NOT_CERT",
				"value": 3
			},
			{
				"code": "20213_722_CERT",
				"value": 5
			},
			{
				"code": "20213_722_NOT_CERT",
				"value": 5
			},
			{
				"code": "20213_723_CERT",
				"value": 10
			},
			{
				"code": "20213_723_NOT_CERT",
				"value": 10
			},
			{
				"code": "20213_724_CERT",
				"value": 9
			},
			{
				"code": "20213_724_NOT_CERT",
				"value": 9
			},
			{
				"code": "20213_725_CERT",
				"value": 5
			},
			{
				"code": "20213_725_NOT_CERT",
				"value": 5
			},
			{
				"code": "20213_726_CERT",
				"value": 4
			},
			{
				"code": "20213_726_NOT_CERT",
				"value": 4
			},
			{
				"code": "20214_718_CERT",
				"value": 11
			},
			{
				"code": "20214_718_NOT_CERT",
				"value": 8
			},
			{
				"code": "20214_719_CERT",
				"value": 7
			},
			{
				"code": "20214_719_NOT_CERT",
				"value": 7
			},
			{
				"code": "20214_720_CERT",
				"value": 0
			},
			{
				"code": "20214_720_NOT_CERT",
				"value": 0
			},
			{
				"code": "20214_721_CERT",
				"value": 3
			},
			{
				"code": "20214_721_NOT_CERT",
				"value": 3
			},
			{
				"code": "20214_722_CERT",
				"value": 5
			},
			{
				"code": "20214_722_NOT_CERT",
				"value": 5
			},
			{
				"code": "20214_723_CERT",
				"value": 10
			},
			{
				"code": "20214_723_NOT_CERT",
				"value": 10
			},
			{
				"code": "20214_724_CERT",
				"value": 9
			},
			{
				"code": "20214_724_NOT_CERT",
				"value": 9
			},
			{
				"code": "20214_725_CERT",
				"value": 5
			},
			{
				"code": "20214_725_NOT_CERT",
				"value": 5
			},
			{
				"code": "20214_726_CERT",
				"value": 4
			},
			{
				"code": "20214_726_NOT_CERT",
				"value": 4
			}
		]
	}
}
export const dataexample = {
	"code": 0,
	"message": "Thành công",
	"data": {
		"title": "Thống kê số lượng cửa hàng xăng dầu theo năm, tiêu chí",
		"structure": {
			"objClass": {
				"name": "Cửa hàng xăng dầu",
				"code": "PetrolStation",
				"subCode": null
			},
			"times": [
				{
					"name": "Năm 2020",
					"code": "2020"
				},
				{
					"name": "Năm 2021",
					"code": "2021"
				},
				{
					"name": "Năm 2022",
					"code": "2022"
				},
				{
					"name": "Năm 2023",
					"code": "2023"
				}
			],
			"districts": null,
			"criteria": {
				"name": "Tình trạng cấp GCN đủ điều kiện",
				"code": "CertStatus",
				"values": [
					{
						"name": "Chưa được cấp GCN đủ điều kiện",
						"code": "NOT_CERT"
					},
					{
						"name": "Đã được cấp GCN đủ điều kiện",
						"code": "CERT"
					}
				]
			}
		},
		"statistic": [
			{
				"code": "2020_CERT",
				"value": 11
			},
			{
				"code": "2020_NOT_CERT",
				"value": 8
			},
			{
				"code": "2021_CERT",
				"value": 7
			},
			{
				"code": "2021_NOT_CERT",
				"value": 7
			},
			{
				"code": "2022_CERT",
				"value": 5
			},
			{
				"code": "2022_NOT_CERT",
				"value": 7
			},
			{
				"code": "2023_CERT",
				"value": 2
			},
			{
				"code": "2023_NOT_CERT",
				"value": 3
			}
		]
	}
}



