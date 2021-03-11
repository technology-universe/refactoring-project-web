export class LoginModel {
    constructor() {
    }
    uname: string;
    upassword: string;
    isRefresh: boolean;
}

export class RegisterModel {
    constructor() {
    }
    user_name: string;
    password: string;
    full_name: string;
    dateofbirth: Date;
    phone: string;
    email: string;
    org_id: string;
}

export class ForgetPassModel {
    constructor() {
    }
    user_name: string;
    email: string;
}