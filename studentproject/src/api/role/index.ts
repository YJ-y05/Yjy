import request from "@/utils/request";

import type { addRoleResponseData, getRoleListResponseData,roleInfoData } from "./type";

export const addRole = (data:roleInfoData) =>request.post<any,addRoleResponseData>("/manage/role/add",data)

export const getRoleLIst = ()=>request.get<any,getRoleListResponseData>("/manage/role/list")

export const updateRole = (data:roleInfoData) => request.post<any,addRoleResponseData>("/manage/role/update",data)