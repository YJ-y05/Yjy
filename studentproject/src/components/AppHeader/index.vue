<template>
    <div class="header">
        <a href="#">
            <img class="logo" src="@/assets/vue.svg" alt="">
            <span class="company">学员管理系统</span>
        </a>
        <el-dropdown trigger="click" @command="handleCommand">
            <span class="el-dropdown-link">
                {{ userStore.user?.username }}
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </span><template #dropdown>
                <el-dropdown-menu>
                    <el-dropdown-item command="a">修改密码</el-dropdown-item>
                    <el-dropdown-item command="b">退出系统</el-dropdown-item>
                </el-dropdown-menu>
            </template>
        </el-dropdown>
        <span class="date">{{ currentTime }}</span>

        <el-dialog v-model="dialogFormVisible" title="修改密码" width="500">
            <el-form :model="userForm" :rules="rules" ref="userFormRef" label-width='100px' label-position='right'
                style="width: 400px;">
                <el-form-item label="原始密码" prop="oldPass">
                    <el-input v-model="userForm.oldPass" type="password" />
                </el-form-item>
                <el-form-item label="新密码" prop="pass">
                    <el-input v-model="userForm.pass" type="password" />
                </el-form-item>
                <el-form-item label="确认密码" prop="checkPass">
                    <el-input v-model="userForm.checkPass" type="password"></el-input>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="updatePwd(userFormRef)">
                        提交
                    </el-button>
                </el-form-item>
            </el-form>
        </el-dialog>
    </div>
</template>
<script setup lang="ts">
import { formateTime } from "@/utils/dataUtils"
import { onMounted, ref, onUnmounted } from "vue"
import useUserStore from "@/store/modules/user";
import { useRouter } from "vue-router";
import { FormInstance, FormRules } from "element-plus"
import { reactive } from "vue"

import { reqCheckPwd, reqUpdatePwd } from "@/api/user/index"
import { nextTick } from "vue";

let $router = useRouter()

let userStore = useUserStore()

const handleCommand = (command: string) => {
    switch (command) {
        case "a":
            handlePwd()
            break;
        case "b":
            handleLogout()
            break;
        default:
            break;
    }
}
let currentTime = ref<string>(formateTime(Date.now()))
let timer: any = null
const getTime = () => {
    timer = setInterval(() => {
        currentTime.value = formateTime(Date.now())
    }, 1000)
}

onMounted(() => {
    getTime()
})


onUnmounted(() => {
    clearInterval(timer)
})

const handleLogout = () => {
    userStore.removeUser()
    if (!userStore.user) {
        $router.replace("/login")
    }
}

const dialogFormVisible = ref(false)

const userFormRef = ref<FormInstance>()

const userForm = reactive({
    oldPass: "",
    pass: "",
    checkPass: ""
})
const validateOldPass = (_rule: any, value: any, callback: any) => {
    reqCheckPwd({
        userId: (userStore.user?._id as string),
        password: value
    }).then(response => {
        if (response.status == 0) {
            callback()
        } else {
            callback(new Error(response.msg))
        }
    })
}

const validatePass = (_rule: any, value: any, callback: any) => {
    if (value !== userForm.pass) {
        callback(new Error("两次密码输入的不一致"))
    } else {
        callback()
    }
}

const rules = reactive<FormRules>({
    oldPass:[
        { validator: validateOldPass, trigger:['blur'],required: true }
],
        pass:[
            {message:"请输入新密码",trigger:['blur'],required:true }
],
        checkPass:[
            { validator: validatePass, trigger:["change"],required: true}
]
})

const updatePwd = (formEl:FormInstance | undefined) => {
    if(!formEl){
        return
    }
    formEl.validate(valid => { 
        if(valid){
            reqUpdatePwd({
                userId:(userStore.user?._id as string),
                password:userForm.pass
            }).then(response =>{
                if(response.status == 0){
                    handleLogout()
                    dialogFormVisible.value = false
                }
            })
        }
    })
}

const handlePwd = ()=>{
    dialogFormVisible.value = true
    nextTick(()=>{
        userFormRef.value?.resetFields()
    })
}
</script>
<style scoped>
.logo {
    vertical-align: middle;
    padding: 0 10px 0 40px;
    width: 25px;
    height: 25px;
}

.company {
    color: white;
    position: absolute;
}

.el-dropdown {
    float: right;
    margin-right: 40px;
    height: 50px;
    line-height: 50px;
}

.el-dropdown-link {
    color: #fff;
    cursor: pointer;
}

.date {
    float: right;
    color: #fff;
    margin-right: 50px;
}
</style>