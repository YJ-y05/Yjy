<template>
  <div>
    <div style="margin: 20px 0;" class="btn_box">
      <el-button @click="handleAdd">
        新增用户
      </el-button>
    </div>
    <el-table :data="users" style="width: 100%; height:380px" border>
      <el-table-column type="index" label="序号" width="60" />
      <el-table-column prop="username" label="用户名" />
      <el-table-column prop="name" label="姓名" />
      <el-table-column prop="phone" label="电话" />
      <el-table-column prop="create_time" label="创建时间" :formatter="resetDate" />
      <el-table-column prop="role_id" label="所属角色" :formatter="formatRole" />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button size="small" @click="handleEdit(scope.row._id)">
            编辑
          </el-button>
          <el-button size="small" type="danger" @click="handleDelete(scope.row._id)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:current-page="currentPage" :page-size="pageSize"
      layout="total, sizes, prev, pager, next , jumper" :total="total" @size-change="handleSizeChange"
      @current-change="handleCurrentChange" :page-sizes="[5, 10, 15, 20]" />

    <el-dialog v-model="userFormVisible" title="用户添加" width="500">
      <el-form :model="user" :rules="rules" ref="userFormRef" label-width='100px' label-position='right'
        style="width: 400px;">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="user.username" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="user.password" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="user.name" />
        </el-form-item>
        <el-form-item label="角色" prop="role_id">
          <el-select v-model="user.role_id" placeholder="请选择">
            <el-option v-for="option in roleOptions" :key="option._id" :label="option.name" :value="option._id" />
          </el-select>
        </el-form-item>
        <el-form-item label="手机号码" prop="phone">
          <el-input v-model="user.phone" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="user._id == null ? addData(userFormRef) : updateData(userFormRef)">
            确定
          </el-button>
          <el-button @click="userFormVisible = false">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from "vue"
import { formateDate } from "@/utils/dataUtils";
import useRoleStore from "@/store/modules/role";
import { roleInfoData } from "@/api/role/type";
import { onMounted } from "vue";
import useUserStore from "@/store/modules/user";
import type { userInfoData } from "@/api/user/type";
import { ElMessage, ElMessageBox, FormInstance, FormRules } from "element-plus";
import { reactive } from "vue";

let roleStore = useRoleStore()
let userStore = useUserStore()

const users = ref<userInfoData[] | undefined>([])

const getUserList = () => {
  userStore.getUserList({ page: currentPage.value, size: pageSize.value }).then(response => {
    users.value = userStore.users
    total.value = (response?.total as number)
  })
}

const resetDate = (_row: any, _colum: any, cellValue: number) => {
  return formateDate(cellValue)
}

let roleOptions = ref<roleInfoData[] | undefined>([])

const getRoleList = () => {
  if (roleStore.roles?.length) {
    roleOptions.value = roleStore.roles
  } else {
    roleStore.roleList().then(() => {
      roleOptions.value = roleStore.roles
    })
  }
}

const formatRole = (_row: any, _colum: any, cellValue: string) => {
  let role = roleOptions.value?.find(item => item._id == cellValue)
  return role?.name
}

onMounted(() => {
  getRoleList()
  getUserList()
})

const handleEdit = (_id: string) => {
  handleAdd()
  userStore.getUserById(_id).then(res => {
    user.value = res as userInfoData
  })
}

const handleDelete = (_id: string) => {
  ElMessageBox.confirm("你确定要删除吗", "Warning", {
    confirmButtonText: "OK",
    cancelButtonText: "Cancel",
    type: "warning"
  }).then(() => {
    userStore.deleteUser(_id).then(() => {
      getUserList()
      ElMessage({
        type: "success",
        message: "删除成功"
      })
    })
  })
}


//分页

const currentPage = ref(1)

const pageSize = ref(5)

const total = ref(0)

const totalPage = ref(1)

const handleSizeChange = (val: number) => {
  pageSize.value = val
  getUserList()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  getUserList()
}

const user = ref<userInfoData>({
  _id: null,
  username: "",
  name: "",
  password: "",
  phone: "",
  role_id: ""
})

const userFormVisible = ref(false)

const userFormRef = ref<FormInstance>()

const validateUserName = (_rule: any, value: any, callback: any) => {
  value = value.trim()
  const length = value && value.length
  const pwdReg = /^[a-zA-Z0-9 ]+$/
  if (value == "") {
    callback(new Error("请输入账号"))
  } else if (length < 4 || length > 12) {
    callback(new Error("长度应该在4-12个字符之间"))
  } else if (!pwdReg.test(value)) {
    callback(new Error("账号必须是小写字母,大写字母数字或下划线组成"))
  } else {
    callback()
  }
}


const validatePhone = (_rule: any, value: any, callback: any) => {
  value = value.trim()
  const phoneReg = /^1[3-9]\d{9}$/
  if (value == "") {
    callback(new Error("请输入手机号"))
  } else if (!phoneReg.test(value)) {
    callback(new Error("请输入正确的手机号"))
  } else {
    callback()
  }
}


const rules = reactive<FormRules>({
  username: [{ validator: validateUserName, trigger: ['blur', "change"], required: true }],
  password: [
    { message: "请输入密码", trigger: 'blur', required: true },
    { message: "密码的长度需要大于等于4", trigger: 'blur', min: 4 },
  ],
  name: [{ message: "请输入姓名", trigger: 'blur', required: true }],
  role_id: [{ message: "请选择角色", trigger: 'blur', required: true }],
  phone: [{ validator: validatePhone, trigger: ['blur', "change"], required: true }]
})

const handleAdd = () => {
  user.value = {
    _id: null,
    username: "",
    name: "",
    password: "",
    phone: "",
    role_id: ""
  }

  userFormVisible.value = true

  nextTick(() => {
    userFormRef.value?.resetFields()
  })
}

const addData = (formEl: FormInstance | undefined) => {
  if (!formEl) {
    return
  }
  formEl.validate(async valid => {
    if (valid) {
      userStore.addUser(user.value).then(() => {
        userFormVisible.value = false
        getUserList()
      })
    } else {
      console.log("error submit");
    }
  })
}

const updateData = (formEl: FormInstance | undefined) => {
  if (!formEl) {
    return
  }
  formEl.validate(async valid => {
    if (valid) {
      userStore.updateUser(user.value).then(() => {
        userFormVisible.value = false
        getUserList()
      })
    } else {
      console.log("error submit");
    }
  })
}
</script>

<style scoped></style>