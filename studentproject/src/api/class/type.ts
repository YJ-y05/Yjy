// 服务器返回学校信息中data选项的数据类型
export interface classInfoData {
    _id?: string | null,
    classname: string,
    _v?: number,
    teacher_id:string,
    manager_id:string
}
// 获取学校列表接口需要携带参数ts类型
export interface classListFormData {
    page:number,
    size:number,
    searchMap:searchMapData
}
interface searchMapData{
        teacher_id:string,
        manager_id:string
}
// 学校信息接口返回数据类型
export interface classResponseData {
    status: number
    data?: classInfoData,
    msg?: string
}
// 获取所有学校接口返回数据类型
export interface classAllResponseData {
    status: number
    data?: classInfoData[],
    msg?: string
}
// 获取学校列表接口返回数据类型
export interface classListResponseData {
    status: number
    data?: classListData,
    msg?: string
}
// 学校列表data数据类型
interface classListData {
    data: classInfoData[],
    total: number
}