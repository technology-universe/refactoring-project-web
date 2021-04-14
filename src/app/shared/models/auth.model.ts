export class LoginModel {
    constructor() {
    }
    username: string
    phone: string
    email: string
    password: string
    deviceId: string
    otpCode: string
}

export class LoginSuccessDataModel {
    constructor() {
    }
    accessToken: string;
    user: UserDataModel;
}

export class UserDataModel {
    constructor() {
    }
        firstName: string;
        lastName: string;
        username: string;
        email: string;
        role: RoleModel;
        updatedAt: string;
        status: number;
        statusUpdAt: string;
        id: string;
        createdAt: string;
        unit: RoleModel;
        position: RoleModel;
        avatarUrl: string;
        secondPhone: string;
        address: string;
}

export class ResetPassModel {
    constructor() {
    }
    email: string;
    newPassword: string;
    secretCode: string;
}

export class RoleModel {
    constructor() {
    }
    code: string
    name: string
    id: string
}