export class UpdateLayerMenu {
    coordinates?: number[]
    listLayer: object[]
}

// export class Ward {
//     label: string = ''
//     layer: string = ''
//     coordinate: number[] = []
// }

export class SelectList {
    value: string
    name: string
}

export class ResultSearch {
    id: number
    lable: string
    layer: string
    coordinates: number[]
    lastUpdate: string
}
//#region Api get all return
export class ListIndustrialClusterApi {
    code: number
    message: string
    data: IndustrialCluster[]
}
export class IndustrialClusterApi {
    code: number
    message: string
    data: IndustrialCluster
}
export class ListMallApi {
    code: number
    message: string
    data: Mall[]
}
export class MallApi {
    code: number
    message: string
    data: Mall
}
export class ListMarketApi {
    code: number
    message: string
    data: Market[]
}

export class MarketApi {
    code: number
    message: string
    data: Market
}
//#endregion

//#region Api get paging return
export class PagingIndustrialClusterApi {
    code: number
    message: string
    data: PagingIndustrialCluster
}
export class PagingMallApi {
    code: number
    message: string
    data: PagingMall
}
export class PagingMarketApi {
    code: number
    message: string
    data: PagingMarket
}

//#endregion

//#region put for update data 


//#endregion


//#region IndustrialCluster
export class PagingIndustrialCluster {
    pageIndex: number
    pageSize: number
    numOfElements: number
    totalElements: number
    totalPages: number
    content: IndustrialCluster[]
    hasPreviousPage: boolean
    hasNextPage: boolean
}
export class IndustrialCluster {
    name: string
    address: string
    establishYear: number
    functions: string
    area: number
    geoLocAdvantages: string
    operationTime: string
    fillingRate: string
    infrastructure: string
    humanResources: string
    service: string
    investAttractSectors: string
    landRentPrice: number
    factoryRentPrice: number
    constructPrice: number
    investCosts: number
    transportCosts: number
    contact: string
    areaMap: any
    electricCosts: number
    waterCosts: number
    laborCosts: number
    shape: {
        type: string
        coordinates: number[][][]
    }
    updatedAt: string
    status: number
    statusUpdAt: string
    id: string
    createdAt: string
}
//#endregion

//#region Mall
export class PagingMall {
    pageIndex: number
    pageSize: number
    numOfElements: number
    totalElements: number
    totalPages: number
    content: Mall[]
    hasPreviousPage: boolean
    hasNextPage: boolean
}

export class Mall {
    id: string
    createdAt: string
    updatedAt: string
    status: number
    statusUpdAt: string
    name: string
    address: string
    ward: Ward
    district: District
    phoneNumber: string
    investor: string
    area: number
    kind: Kind
    management: string
    functions: string
    note: string
    type: Type
    shape: {
        type: string
        coordinates: number[]
    }
    proceeds: number
    totalRetailSales: number
    price: number
}
//#endregion

//#region Market
export class Market {
    id: string
    createdAt: string
    updatedAt: string
    status: number
    statusUpdAt: string
    name: string
    address: string
    ward: Ward
    district: District
    phoneNumber: string
    type: Type
    area: number
    kind: Kind
    management: string
    managementRoles: string
    proceeds: number
    totalRetailSales: number
    price: number
    note: string
    shape: {
        type: string
        coordinates: number[]
    }
}

export class PagingMarket {
    pageIndex: number
    pageSize: number
    numOfElements: number
    totalElements: number
    totalPages: number
    content: Market[]
    hasPreviousPage: boolean
    hasNextPage: boolean
}
//#endregion
export class Type {
    id: string
    createdAt: string
    code: string
    name: string
    objClass: string
}

export class Kind {
    id: string
    createdAt: string
    code: string
    name: string
    objClass: string
}
export class District {
    id: string
    createdAt: string
    code: string
    name: string
    nameEn: string
    level: string
    province: Province
}
export class Province {
    id: string
    createdAt: string
    code: string
    name: string
    nameEn: string
    level: string
}
export class Ward {
    id: string
    createdAt: string
    code: string
    name: string
    nameEn: string
    level: string
    district: District
}