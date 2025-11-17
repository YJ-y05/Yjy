<template>
  <div class="login-container">
    <el-form :rules="rules" ref="ruleFormRef" :model="form" label-width="80px" class="login-form">
      <h2 class="login-title">登录</h2>
      <el-form-item label="账号" prop="username">
        <el-input v-model="form.username" placeholder="请输入账号"></el-input>
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input type="password" v-model="form.password" placeholder="请输入密码"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSubmit(ruleFormRef)">登录</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script lang="ts" setup>
import { ElMessage, FormInstance, FormRules } from 'element-plus';
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router';
import useUserStore from '@/store/modules/user';

let $router = useRouter()
let userStore = useUserStore()

const form = reactive({
  username: "",
  password: ""
})

const onSubmit = (formEl: FormInstance | undefined) => {
  if (!formEl) {
    return
  }
  formEl.validate(async valid => {
    if (valid) {
      try{
        await userStore.userLogin(form)

        $router.push("/")

        ElMessage({
          type:"success",
          message:"登录成功"
        })
      } catch(error){
        ElMessage({
          type:"error",
          message:(error as Error).message
        })
      }
    } else {
      console.log("error submit")
    }
  })
}

const ruleFormRef = ref<FormInstance>()

const validateUserName = (_rule: any, value: any, callback: any) => {
  value = value.trim()
  const length = value && value.length
  const pwdreg = /^[a-zA-Z0-9_]+$/
  if (value == "") {
    callback(new Error("请输入账号"))
  } else if (length < 4 || length > 12) {
    callback(new Error("长度应该在4-12个字符之间"))
  } else if (!pwdreg.test(value)) {
    callback(new Error("账号必须是小写字母，大写字母数字或下划线组成"))
  } else {
    callback()
  }
}

const rules = reactive<FormRules>({
  username: [
    { validator: validateUserName, trigger: ['blur', "change"], required: true }
  ],
  password: [
    { message: "请输入密码", trigger: ['blur', "change"], required: true }
  ],
})


</script>
<style scoped>
.login-container {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: url(../../assets/image.png) no-repeat center/cover;
}

.login-form {
  width: 350px;
  margin: 160px auto;
  background-color: rgba(255, 255, 255, 0.852);
  padding: 30px;
  border-radius: 20px;
}

.login-title {
  text-align: center;
  color: rgb(71, 38, 4);
}
</style>