<template>
  <div>
    <el-form style="margin: 20px 0;" ref="searchFormRef" :model="searchMap" :inline="true">
      <el-form-item prop="name">
        <el-input v-model="searchMap.name" placeholder="根据姓名査询" />
      </el-form-item>
      <el-form-item prop="direction" style="width: 200px;">
        <el-select v-model="searchMap.direction" placeholder="根据学习方向査询">
          <el-option v-for="option in directionOptions" :key="option._id" :label="option.name" :value="option._id" />
        </el-select>
      </el-form-item>
      <el-form-item prop="class" style="width: 200px;">
        <el-select v-model="searchMap.class" placeholder="根据班级査询">
          <el-option v-for="option in classOptions" :key="option._id" :label="option.classname" :value="option._id" />
        </el-select>
      </el-form-item>
      <el-form-item prop="teacher_id" style="width: 200px;">
        <el-select v-model="searchMap.teacher_id" placeholder="根据教师查询">
          <el-option v-for="option in teacherOptions" :key="option._id" :label="option.name" :value="option._id" />
        </el-select>
      </el-form-item>
      <el-form-item prop="manager_id" style="width: 200px;">
        <el-select v-model="searchMap.manager_id" placeholder="根据学管査询">
          <el-option v-for="option in managerOptions" :key="option._id" :label="option.name" :value="option._id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handlerAdd">
          新增学员
        </el-button>
        <el-button @click="searchData">
          查询
        </el-button>
        <el-button @click="resetForm(searchFormRef)">
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <el-table :data="students" style="width: 100%;height: 380px;" border>
      <el-table-column type="expand">
        <template #default="props">
          <div style="padding: 20px;">
            <p>学生姓名: {{ props.row.name }}</p>
            <p>性别: {{ dataFilter(props.row.gender, genderOptions) }}</p>
            <p>所在学校: {{ props.row.school }}</p>
            <p>专业: {{ props.row.major }}</p>
            <p>年级: {{ dataFilter(props.row.grade, gradeOptions) }}</p>
            <p>学历: {{ dataFilter(props.row.education, educationOptions) }}</p>
            <p>学习方向: {{ dataFilter(props.row.direction, directionOptions) }}</p>
            <p>身份证号码: {{ props.row.id_number }}</p>
            <p>电话号码: {{ props.row.phone }}</p>
            <p>家长姓名: {{ props.row.parent }}</p>
            <p>家长联系电话: {{ props.row.parent_phone }}</p>
            <p>家庭住址: {{ props.row.address }}</p>
            <p>QQ号码: {{ props.row.qq }}</p>
            <p>所在班级: {{ classFilter(props.row.class, classOptions) }}</p>
            <p>入学时间: {{ props.row.admission_date }}</p>
            <p>授课教师: {{ dataFilter(props.row.teacher_id, teacherOptions) }}</p>
            <p>学管: {{ dataFilter(props.row.manager_id, managerOptions) }}</p>
            <p>照片:
              <el-image style="width:200px; height: 200px" v-for="(item , index) in props.row.pictures"
              :key="index" :src="baseApi + '/upload/' + item" :zoom-rate="1.2" :max-scale="7"
              :min-scale="0.2":preview-src-list="getSrcList(props.row.pictures)" :initial-index="0"
              fit="cover" />
            </p>
            <p>备注信息: <span v-html="props.row.note"></span></p>
          </div>
        </template>
      </el-table-column>
      <el-table-column type="index" label="序号" width="80" />
      <el-table-column prop="name" label="学生姓名" width="100" />
      <el-table-column prop="gender" label="性别" width="100">

        <template #default="scope">
          {{ dataFilter(scope.row.gender, genderOptions) }}
        </template>
      </el-table-column>
      <el-table-column prop="direction" label="学习方向">
        <template #default="scope">
          {{ dataFilter(scope.row.direction, directionOptions) }}
        </template>
      </el-table-column>
      <el-table-column prop="phone" label="电话号码" />
      <el-table-column prop="class" label="所在班级">
        <template #default="scope">
          {{ classFilter(scope.row.class, classOptions) }}
        </template>
      </el-table-column>
      <el-table-column prop="teacher_id" label="授课教师">
        <template #default="scope">
          {{ dataFilter(scope.row.teacher_id, teacherOptions) }}
        </template>
      </el-table-column>
      <el-table-column prop="manager_id" label="学管">
        <template #default="scope">
          {{ dataFilter(scope.row.manager_id, managerOptions) }}
        </template>
      </el-table-column>
      <el-table-column prop="admission_date" label="入学时间" />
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
  </div>
</template>

<script setup lang="ts">
import { classInfoData } from '@/api/class/type';
import { ref } from "vue"
import useClassStore from '@/store/modules/class';
import { onMounted } from 'vue';
import { reactive } from 'vue';
import { ElMessage, ElMessageBox, FormInstance } from 'element-plus';
import { userInfoData } from '@/api/user/type';
import useRoleStore from '@/store/modules/role';
import useUserStore from '@/store/modules/user';
import { roleInfoData } from '@/api/role/type';
import useSchoolStore from '@/store/modules/school';
import useStudentStore from '@/store/modules/student';
import { studentInfoData } from '@/api/student/type';
const classStore = useClassStore()
const roleStore = useRoleStore()
const userStore = useUserStore()
const schoolStore = useSchoolStore()
const studentStore = useStudentStore()

let searchMap = reactive({
  teacher_id: "",
  manager_id: "",
  name: "",
  direction: "",
  class: ""
})

let students = ref<studentInfoData[]>([])

let roleOptions = ref<roleInfoData[] | undefined>([])

let userOptions = ref<userInfoData[] | undefined>([])

let classOptions = ref<classInfoData[] | undefined>([])

let teacher_role_id = ref<string | undefined>("")
let manager_role_id = ref<string | undefined>("")

let teacherOptions = ref<userInfoData[]>([])
let managerOptions = ref<userInfoData[]>([])

interface FilterData {
  _id: string,
  name: string
}

let genderOptions = ref<FilterData[]>([
  { _id: "0", name: "男" },
  { _id: "1", name: "女" }
])

let gradeOptions = ref<FilterData[]>([
  { _id: "1", name: "大一" },
  { _id: "2", name: "大二" },
  { _id: "3", name: "大三" },
  { _id: "4", name: "大四" },
  { _id: "5", name: "在读研究生" }
])

let educationOptions = ref<FilterData[]>([
  { _id: "1", name: "专科" },
  { _id: "2", name: "本科" },
  { _id: "3", name: "研究生" },
  { _id: "4", name: "社会" },
])

let directionOptions = ref<FilterData[]>([
  { _id: "1", name: "Web前端" },
  { _id: "2", name: "c/c++" },
  { _id: "3", name: "java" },
  { _id: "4", name: "少儿编程" },
])

const dataFilter = (_id: string, options: any) => {
  const obj = options.find((item: any) => item._id == _id)

  return obj ? obj.name : ""
}

const classFilter = (_id: string, options: any) => {
  const obj = options.find((item: any) => item._id == _id)

  return obj ? obj.classname : ""
}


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

const getClassList = () => {
  if (classStore.classes?.length) {
    classOptions.value = classStore.classes
  } else {
    classStore.getClassAll().then(() => {
      classOptions.value = classStore.classes
    })
  }
}


const getStudentList = () => {
  studentStore.getStudentList({ page: currentPage.value, size: pageSize.value, searchMap }).then((response) => {
    students.value = studentStore.students as studentInfoData[]
    total.value = response?.total as number
    totalPage.value = total.value / pageSize.value
  })
}


//分页

const currentPage = ref(1)

const pageSize = ref(5)

const total = ref(0)

const totalPage = ref(1)

const handleSizeChange = (val: number) => {
  pageSize.value = val
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

onMounted(() => {
  getRoleList()
  getUserList()
  getClassList()
  getStudentList()
})

const handleEdit = (id: string) => {
  $router.push(`/student/update/${id}`)
}

const handleDelete = (id: string) => {
  ElMessageBox.confirm("确定要删除此数据吗", "Warning", {
    confirmButtonText: "OK",
    cancelButtonText: "Cancel",
    type: "warning"
  }).then(() => {
    studentStore.deleteStudent(id).then(() => {
      getStudentList()
      ElMessage({
        type:"success",
        message:"删除成功"
      })
    })
  })
}

import { useRouter } from 'vue-router'
let $router = useRouter()
const handlerAdd = () => {
  $router.push(`/student/update/-1`)
 }

let searchFormRef = ref<FormInstance>()

const resetForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.resetFields()
}

const searchData = () => {
  currentPage.value = 1
  getStudentList()
}

const baseApi = import.meta.env.VITE_APP_BASE_API


const getSrcList = (imgList:string[]) =>{
  return imgList.map(item => baseApi + "/upload" + item)
}


</script>

<style scoped></style>