import { reqLogin, reqUserAdd, reqUserAll, reqUserById, reqUserDelete, reqUserList, reqUserUpdate } from "@/api/user"
import { loginFormData, loginResponseData, userAllResponseData, userInfoData, userListFormData, userListResponseData } from "@/api/user/type"
import { defineStore } from "pinia"
import { UserState } from "./type/type"

let useUserStore = defineStore("User", {
    state: (): UserState => {
        return {
            // token:localStorage.getItem("VUE-TOKEN")
            user: JSON.parse((localStorage.getItem("VUE3-USER") as string)),
            users: []
        }
    },
    actions: {
        async userLogin(data: loginFormData) {
            let result: loginResponseData = await reqLogin(data)

            if (result.status == 0) {
                this.user = (result.data as userInfoData)

                localStorage.setItem("VUE3-USER", JSON.stringify(result.data))

                return "OK"
            } else {
                return Promise.reject(new Error(result.msg))
            }
        },
        removeUser() {
            this.user = null
            localStorage.removeItem("VUE3-USER")
        },
        async getUserAll() {
            let result: userAllResponseData = await reqUserAll()
            if (result.status == 0) {
                this.users = (result.data as userInfoData[])

                return "OK"
            } else {
                return Promise.reject(new Error(result.msg))
            }
        },
        async getUserList(data: userListFormData) {
            let result: userListResponseData = await reqUserList(data)
            if (result.status == 0) {
                this.users = (result.data?.data as userInfoData[])

                return result.data
            } else {
                return Promise.reject(new Error(result.msg))
            }
        },
        async addUser(data: userInfoData) {
            let result: loginResponseData = await reqUserAdd(data)
            if (result.status == 0) {
                return "OK"
            } else {
                return Promise.reject(new Error(result.msg))
            }
        },
        async getUserById(_id: string) {
            let result: loginResponseData = await reqUserById(_id)
            if (result.status == 0) {
                return result.data
            } else {
                return Promise.reject(new Error(result.msg))
            }
        },
        async updateUser(data: userInfoData) {
            let result: loginResponseData = await reqUserUpdate(data)
            if (result.status == 0) {
                return "OK"
            } else {
                return Promise.reject(new Error(result.msg))
            }
        },
        async deleteUser(userId: string) {
            let result: loginResponseData = await reqUserDelete(userId)
            if (result.status == 0) {
                return "Ok"
            } else {
                return Promise.reject(new Error(result.msg))
            }
        }
    }
})
export default useUserStore