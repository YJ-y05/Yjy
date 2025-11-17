<template>
  <div>
    <el-form style="margin: 20px 0;" ref="searchFormRef" :model="searchMap" :inline="true">
      <el-form-item label="授课教师" prop="teacher_id" style="width: 200px;">
        <el-select v-model="searchMap.teacher_id" placeholder="根据教师查询">
          <el-option v-for="option in teacherOptions" :key="option._id" :label="option.name" :value="option._id" />
        </el-select>
      </el-form-item>
      <el-form-item label="学管" prop="manager_id" style="width: 200px;">
        <el-select v-model="searchMap.manager_id" placeholder="根据学管查询">
          <el-option v-for="option in managerOptions" :key="option._id" :label="option.name" :value="option._id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handlerAdd">
          添加班级
        </el-button>
        <el-button @click="searchData">
          查询
        </el-button>
        <el-button @click="resetForm(searchFormRef)">
          重置
        </el-button>
      </el-form-item>
    </el-form>
    <el-table :data="classes" style="width: 100%; height:380px" border>
      <el-table-column type="index" label="序号" width="60" />
      <el-table-column prop="classname" label="班级名称" />
      <el-table-column prop="teacher_id" label="授课教师"  :formatter="formatTeacher"/>
      <el-table-column prop="manager_id" label="学管"  :formatter="formatManager"/>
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

    <el-dialog v-model="classFormVisible" title="班级添加" width="500">
      <el-form :model="updateClass" :rules="rules" ref="classFormRef" label-width='100px' label-position='right'
        style="width: 400px;">
        <el-form-item label="班级名称" prop="classname">
          <el-input v-model="updateClass.classname" />
        </el-form-item>
        <el-form-item label="授课教师" prop="teacher_id">
          <el-select v-model="updateClass.teacher_id" placeholder="请选择教师">
            <el-option v-for="option in teacherOptions" :key="option._id" :label="option.name" :value="option._id" />
          </el-select>
        </el-form-item>
        <el-form-item label="学管" prop="manager_id">
          <el-select v-model="updateClass.manager_id" placeholder="请选择学管">
            <el-option v-for="option in managerOptions" :key="option._id" :label="option.name" :value="option._id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="updateClass._id == null ? addData(classFormRef) : updateData(classFormRef)">
            确定
          </el-button>
          <el-button @click="classFormVisible = false">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { classInfoData } from '@/api/class/type';
import { ref } from "vue"
import useClassStore from '@/store/modules/class';
import { onMounted } from 'vue';
import { reactive } from 'vue';
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus';
import { nextTick } from 'vue';
import { userInfoData } from '@/api/user/type';
import useRoleStore from '@/store/modules/role';
import useUserStore from '@/store/modules/user';
import { roleInfoData } from '@/api/role/type';

let searchFormRef = ref<FormInstance>()

const searchData = () =>{
  currentPage.value = 1
  getClassList()
}

const resetForm = (formEl:FormInstance | undefined) =>{
  if(!formEl) return
  formEl.resetFields()
}

const formatTeacher = (_row:any,_column:any,cellValue:string) =>{
  let teacher = teacherOptions.value.find(item => item._id == cellValue)
  return teacher?.name
}

const formatManager = (_row:any,_column:any,cellValue:string) =>{
  let manager = managerOptions.value.find(item => item._id == cellValue)
  return manager?.name
}

let roleStore = useRoleStore()
let userStore = useUserStore()

let roleOptions = ref<roleInfoData[] | undefined>([])
let userOptions = ref<userInfoData[] | undefined>([])

let teacher_role_id = ref<string | undefined>("")
let manager_role_id = ref<string | undefined>("")

let teacherOptions = ref<userInfoData[]>([])
let managerOptions = ref<userInfoData[]>([])

const getRoleList = () => {
  if (roleStore.roles?.length) {
    roleOptions.value = roleStore.roles
    roleOptions.value.forEach(item => {
      if (item.name == "教师") {
        teacher_role_id.value = item._id
      } else if (item.name == "学管") {
        manager_role_id.value = item._id
      }
    })
  } else {
    roleStore.roleList().then(() => {
      roleOptions.value = roleStore.roles
      roleOptions.value?.forEach(item => {
        if (item.name == "教师") {
          teacher_role_id.value = item._id
        } else if (item.name = "学管") {
          manager_role_id.value = item._id
        }
      })
    })
  }
}

const getUserList = () => {
  if (userStore.users?.length) {
    userOptions.value = userStore.users
    userOptions.value.forEach(item => {
      if (item.role_id == teacher_role_id.value) {
        teacherOptions.value.push(item)
      } else if (item.role_id == manager_role_id.value) {
        managerOptions.value.push(item)
      }
    })
  } else {
    userStore.getUserAll().then(() => {
      userOptions.value = userStore.users
      userOptions.value?.forEach(item => {
        if (item.role_id == teacher_role_id.value) {
          teacherOptions.value.push(item)
        } else if (item.role_id == manager_role_id.value) {
          managerOptions.value.push(item)
        }
      })
    })
  }
}


let classStore = useClassStore()

const classes = ref<classInfoData[] | undefined>()

const handleEdit = (id: string) => {
  handlerAdd()
  classStore.getClassById(id).then(response => {
    updateClass.value = response as classInfoData
  })
}

const handleDelete = (id: string) => {
  ElMessageBox.confirm("确定要删除此数据吗", "Warning", {
    confirmButtonText: "OK",
    cancelButtonText: "Cancel",
    type: "warning"
  }).then(() => {
    classStore.deleteClass(id).then(() => {
      getClassList()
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
  getClassList()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  getClassList()
}

const getClassList = () => {
  classStore.getClassList({ page: currentPage.value, size: pageSize.value, searchMap }).then((response) => {
    classes.value = classStore.classes
    total.value = response?.total as number
    totalPage.value = total.value / pageSize.value
  })
}

onMounted(() => {
  getRoleList()
  getUserList()
  getClassList()
})

const handlerAdd = () => {
  classFormVisible.value = true
  nextTick(() => {
    classFormRef.value?.resetFields()
  })
  updateClass.value = {
    _id: null,
    classname: "",
    teacher_id: "",
    manager_id: ""
  }
}

let classFormVisible = ref(false)

let updateClass = ref<classInfoData>({
  _id: null,
  classname: "",
  teacher_id: "",
  manager_id: ""
})

let searchMap = reactive({
  teacher_id: "",
  manager_id: ""
})

let rules = reactive<FormRules>({
  classname: [{ required: true, message: "请输入班级名称", trigger: "blur" }],
  teacher_id: [{ required: true, message: "请输入教师", trigger: "blur" }],
  manager_id: [{ required: true, message: "请输入学管", trigger: "blur" }]
})

const classFormRef = ref<FormInstance>()

const addData = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async valid => {
    if (valid) {
      classStore.addClass(updateClass.value).then(() => {
        classFormVisible.value = false
        getClassList()
      })
    }
  })
}

const updateData = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async valid => {
    if (valid) {
      classStore.updateClass(updateClass.value).then(() => {
        classFormVisible.value = false
        getClassList()
      })
    }
  })
}
</script>

<style scoped></style>