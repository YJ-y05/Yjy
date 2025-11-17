import request from "@/utils/request";

import type {
    loginFormData,
    loginResponseData,
    pwdData,
    checkpwdResponseData,
    userAllResponseData,
    userListFormData,
    userListResponseData,
    userInfoData
} from "./type"

enum API {
    LOGIN_URL = "/login",
    LOGOUT_URL = "/logout",
    CHECK_PWD_URL = "/manage/user/pwd",
    UPDATE_PWD_URL = "/manage/user/pwd",
    USER_ALL_URL = "/manage/user/all",
    USER_LIST_URL = "/manage/user/list",
    USER_ADD_URL = "/manage/user/add",
    USER_GET_ID_URL ="/manage/user/find",
    USER_UPDATE_URL ="/manage/user/update",
    USER_DELETE_URL="/manage/user/delete"
}

export const reqLogin = (data:loginFormData) => request.post<any,loginResponseData>(API.LOGIN_URL,data)

export const reqlogout = () => request.post<any,any>(API.LOGIN_URL)

export const reqCheckPwd = (data:pwdData) => request.post<any,checkpwdResponseData>(API.CHECK_PWD_URL,data)

export const reqUpdatePwd = (data:pwdData) => request.put<any,checkpwdResponseData>(API.UPDATE_PWD_URL,data)

export const reqUserAll = ()=>{
    return request.get<any,userAllResponseData>(API.USER_ALL_URL)
}

export const reqUserList = (data:userListFormData)=>{
    return request.post<any,userListResponseData>(API.USER_LIST_URL,data)
}

export const reqUserAdd = (data:userInfoData)=>{
    return request.post<any,loginResponseData>(API.USER_ADD_URL,data)
}

export const reqUserById=(_id:string)=>{
    return request.get<any, loginResponseData>(API.USER_GET_ID_URL + `?_id=${_id}`)
}

export const reqUserUpdate=(data:userInfoData)=>{
    return request.post<any,loginResponseData>(API.USER_UPDATE_URL, data)
}

export const reqUserDelete=(userId:string)=>{
    return request.post<any, loginResponseData>(API.USER_DELETE_URL, { userId })
}