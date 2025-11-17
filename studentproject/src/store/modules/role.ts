import { defineStore } from "pinia"
import { RoleStore } from "./type/type"
import { addRoleResponseData, getRoleListResponseData, roleInfoData } from "@/api/role/type"
import { addRole, getRoleLIst, updateRole } from "@/api/role"

let useRoleStore = defineStore("Role", {
    state: (): RoleStore => {
        return {
            roles: []
        }
    },
    actions: {
        async roleList() {
            let result: getRoleListResponseData = await getRoleLIst();
            if (result.status == 0) {
                this.roles = result.data
                return "OK"
            } else {
                return Promise.reject(new Error(result.msg))
            }
        },
        async useAddRole(data: roleInfoData) {
            let result: addRoleResponseData = await addRole(data)
            if (result.status == 0) {
                return "OK"
            } else {
                return Promise.reject(new Error(result.msg))
            }
        },
        async useUpdateRole(data:roleInfoData){
            let result:addRoleResponseData = await updateRole(data)
            if(result.status == 0){
                return "OK"
            }else{
                return Promise.reject(new Error(result.msg))
            }
        }
    }
})
export default useRoleStore