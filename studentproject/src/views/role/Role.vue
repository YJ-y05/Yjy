<template>
  <div>
    <div style="margin: 20px 0;" class="btn_box">
      <el-button type="primary" @click="handleAdd">创建角色</el-button>
      <el-button @click="roleAuthVisible = true" type="primary"
        :disabled="currentRow == null ? true : false">设置角色权限</el-button>
    </div>
    <el-table @current-change="handleCurrentChange" :data="roleList" height="380" style="width: 100%" border>
      <el-table-column type="index" prop="date" label="序号" width="60" />
      <el-table-column prop="name" label=" 角色名称" />
      <el-table-column prop="create_time" label="创建时间" :formatter="resetDate" />
      <el-table-column prop="auth_time" label="授权时间" :formatter="resetDate" />
      <el-table-column prop="auth_name" label="授权人" />
    </el-table>

    <el-dialog v-model="roleFormVisible" title="添加角色" width="500">
      <el-form :model="role" :rules="rules" ref="roleFormRef" label-width='100px' label-position='right'
        style="width: 400px;">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="role.name" placeholder="请输入角色名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="addData(roleFormRef)">
            确定
          </el-button>
          <el-button @click="roleFormVisible = false">取消</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="roleAuthVisible" title="角色权限" width="500">
      <Auth :role="currentRow" v-if="roleAuthVisible"  ref="authRef" />
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="updateData">
            确定
          </el-button>
          <el-button @click="roleAuthVisible = false">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import { formateDate } from "@/utils/dataUtils";
import type { roleInfoData } from "@/api/role/type";
import useRoleStore from "@/store/modules/role"
import { FormInstance,FormRules } from "element-plus";
import { nextTick } from "vue";
import Auth from "./components/Auth.vue"
import useUserStore from "@/store/modules/user";

let roleStore = useRoleStore()

const resetDate = (_row:any,_colum:any,cellValue:number) =>{
  return formateDate(cellValue)
}

const roleList = ref<roleInfoData[] | undefined>([])
const currentRow:any = ref(null)

const handleAdd = () => {
  roleFormVisible.value = true
  nextTick(()=>{
    roleFormRef.value?.resetFields()
  })
}

const handleCurrentChange = (val: any) => {
  currentRow.value = val
}

const getRoleList = () => {
  roleStore.roleList().then(() => {
    roleList.value = roleStore.roles
  })
}

onMounted(() => {
  getRoleList()
})

const roleFormVisible = ref(false)

let role = reactive({
  name:""
})

const addData = (formEl:FormInstance | undefined) =>{
  if(!formEl) return 
  formEl.validate(async (valid) =>{
    if(valid){
      roleStore.useAddRole(role).then(() =>{
        roleFormVisible.value = false
        getRoleList()
      })
    }
  })
}

const rules = reactive<FormRules>({
  name:[
    {required:true,trigger:'blur',message:"请输入角色名称"}
  ]
})

const roleFormRef = ref<FormInstance>()

const roleAuthVisible = ref(false)

let userStore = useUserStore()

const updateData = () =>{
  const newRole = authRef.value.getMenus()

  currentRow.value.menus = newRole.menus

  currentRow.value.name = newRole.name

  currentRow.value.auth_name = userStore.user?.username

  roleStore.useUpdateRole(currentRow.value).then(()=>{
    roleAuthVisible.value = false
    getRoleList()
  })
}

const authRef = ref()
</script>

<style scoped></style>
