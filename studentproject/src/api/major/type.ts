// 服务器返回学校信息中data选项的数据类型
export interface majorInfoData {
    _id?: string | null,
    majorname: string,
    _v?: number,
    value?:any
}
// 获取学校列表接口需要携带参数ts类型
export interface majorListFormData {
    page:number,
    size:number
  }
// 学校信息接口返回数据类型
export interface majorResponseData {
    status: number
    data?: majorInfoData,
    msg?: string
}
// 获取所有学校接口返回数据类型
export interface majorAllResponseData {
    status: number
    data?: majorInfoData[],
    msg?: string
}
// 获取学校列表接口返回数据类型
export interface majorListResponseData {
    status: number
    data?: majorListData,
    msg?: string
}
// 学校列表data数据类型
interface majorListData {
    data: majorInfoData[],
    total: number
}