export class EmailDetail {
    id: string;
    systemEmail: string;
    email: string;
    method: string;
    port: number;
    createDate: string;
    lastUpdate: string;
}

export class MailModel {
    address: string; //email
    host: string;
    port: number;
    updatedAt: string;
    status: number;
    statusUpdAt: string;
    id: string;
    createdAt: string;
}

export class UpdateMailModel {
    address: string;
    host: string;
    port: number;
}

export class CreateMailModel {
    address: string;
    password: string;
    host: string;
    port: number;
}

export class MailSystemProtocolModel {
    id: string;
    name: string;
}

export class ChangePasswordMailModel {
    password: string;
}