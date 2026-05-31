import axios from "axios"
import { ElLoading, ElMessage, ElNotification } from "element-plus"
import useUserStore from "@/store/modules/user"

const loading = {
    loadingInstance:null,
    open(){
        if(this.loadingInstance == null){
            //@ts-ignore
            this.loadingInstance = ElLoading.service({
                text:"拼命加载中",
                background:"rgba(0,0,0,0.5)",
                target:".main"
            })
        }
    },
    close(){
        if(this.loadingInstance != null){
            //@ts-ignore
            this.loadingInstance.close()
        }
        this.loadingInstance = null
    }
}

let request = axios.create({
    // baseURL: "/mock",
    baseURL:import.meta.env.VITE_APP_BASE_API,
    timeout: 5000
})

const getMenus = () =>{
    const userStore = useUserStore()
    const user = userStore.user
    if(!user || !user.role_id || user.username == "admin"){
        return
    }
    let roleId = user.role_id

    const userMenus = user.role?.menus
    request({
        url:"/menus",
        method:"post",
        data:{
            roleId
        }
    }).then(response =>{
        if(response.status == 0){
            const menus = response.data.menus

            if(userMenus?.length == menus.length){
                userMenus?.forEach(item =>{
                    if(menus.indexOf(item) == -1){
                        userStore.removeUser()
                        ElMessage({
                            message:"当前登录的用户权限被修改,请重新登录",
                            type:"warning"
                        })
                        window.location.href = "/login"
                    }
                })
            }else{
                userStore.removeUser()
                ElMessage({
                    message:"当前登录的用户权限被修改,请重新登录",
                    type:"warning"
                })
                window.location.href = "/login"
            }
        }
        return
    })
}

request.interceptors.request.use(config => {
    if(config.url != "/menus" && config.url != "/login"){
        getMenus()
    }
    return config
})

request.interceptors.response.use((response) =>{
    const resp = response.data
    if(resp.status != 0){
        ElNotification({
            title:"警告",
            message:resp.msg,
            type:"warning"
        })
    }
    loading.close()
    return response.data
},(error) =>{
    let msg = ""
    const status = error.response?.status
    switch (status) {
        case 401:
            msg = "token过期"
            break;
        case 403:
            msg = "无权访问"
            break;
        case 404:
            msg = "请求地址错误"
            break;
        case 500:
            msg = "服务器内部问题"
            break;
        default:
            msg = "无网络"
    }
    ElMessage({
        type:"error",
        message:msg
    })
    return Promise.reject(error)
})

export default request