<template>
  <div>
    <div style="margin: 20px 0;" class="btn_box">
      <el-button @click="handlerAdd">
        添加学校
      </el-button>
    </div>
    <el-table :data="schools" style="width: 100%; height:380px" border>
      <el-table-column type="index" label="序号" width="60" />
      <el-table-column prop="schoolname" label="学校名称" />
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

    <el-dialog v-model="schoolFormVisible" title="学校添加" width="500">
      <el-form :model="school" :rules="rules" ref="schoolFormRef" label-width='100px' label-position='right'
        style="width: 400px;">
        <el-form-item label="学校名称" prop="schoolname">
          <el-input v-model="school.schoolname" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="school._id == null ? addData(schoolFormRef) : updateData(schoolFormRef)">
            确定
          </el-button>
          <el-button @click="schoolFormVisible = false">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { schoolInfoData } from '@/api/school/type';
import { ref } from "vue"
import useSchoolStore from '@/store/modules/school';
import { onMounted } from 'vue';
import { reactive } from 'vue';
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus';
import { nextTick } from 'vue';

let schoolStore = useSchoolStore()

const schools = ref<schoolInfoData[] | undefined>()

const handleEdit = (id: string) => {
  handlerAdd()
  schoolStore.getSchoolById(id).then(response => {
    school.value = response as schoolInfoData
  })
}

const handleDelete = (id: string) => {
  ElMessageBox.confirm("确定要删除此数据吗", "Warning", {
    confirmButtonText: "OK",
    cancelButtonText: "Cancel",
    type: "warning"
  }).then(() => {
    schoolStore.deleteSchool(id).then(() => {
      getSchoolList()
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
  getSchoolList()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  getSchoolList()
}

const getSchoolList = () => {
  schoolStore.getSchoolList({ page: currentPage.value, size: pageSize.value }).then((response) => {
    schools.value = schoolStore.schools
    total.value = response?.total as number
    totalPage.value = total.value / pageSize.value
  })
}

onMounted(() => {
  getSchoolList()
})

const handlerAdd = () => {
  schoolFormVisible.value = true
  nextTick(() => {
    schoolFormRef.value?.resetFields()
  })
  school.value = {
    _id: null,
    schoolname: ""
  }
}

let schoolFormVisible = ref(false)

let school = ref<schoolInfoData>({
  _id: null,
  schoolname: ""
})

let rules = reactive<FormRules>({
  schoolname: [{ required: true, message: "请输入学校名称", trigger: "blur" }]
})

const schoolFormRef = ref<FormInstance>()

const addData = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async valid => {
    if (valid) {
      schoolStore.addSchool(school.value).then(() => {
        schoolFormVisible.value = false
        getSchoolList()
      })
    }
  })
}

const updateData = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async valid => {
    if (valid) {
      schoolStore.updateSchool(school.value).then(() => {
        schoolFormVisible.value = false
        getSchoolList()
      })
    }
  })
}
</script>

<style scoped></style>