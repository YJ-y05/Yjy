<template>
  <div>
    <div style="margin: 20px 0;" class="btn_box">
      <el-button @click="handlerAdd">
        添加专业
      </el-button>
    </div>
    <el-table :data="majors" style="width: 100%; height:380px" border>
      <el-table-column type="index" label="序号" width="60" />
      <el-table-column prop="majorname" label="学校名称" />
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

    <el-dialog v-model="majorFormVisible" title="学校添加" width="500">
      <el-form :model="major" :rules="rules" ref="majorFormRef" label-width='100px' label-position='right'
        style="width: 400px;">
        <el-form-item label="学校名称" prop="majorname">
          <el-input v-model="major.majorname" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="major._id == null ? addData(majorFormRef) : updateData(majorFormRef)">
            确定
          </el-button>
          <el-button @click="majorFormVisible = false">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { majorInfoData } from '@/api/major/type';
import { ref } from "vue"
import useMajorStore from '@/store/modules/major';
import { onMounted } from 'vue';
import { reactive } from 'vue';
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus';
import { nextTick } from 'vue';

let majorStore = useMajorStore()

const majors = ref<majorInfoData[] | undefined>()

const handleEdit = (id: string) => {
  handlerAdd()
  majorStore.getMajorById(id).then(response => {
    major.value = response as majorInfoData
  })
}

const handleDelete = (id: string) => {
  ElMessageBox.confirm("确定要删除此数据吗", "Warning", {
    confirmButtonText: "OK",
    cancelButtonText: "Cancel",
    type: "warning"
  }).then(() => {
    majorStore.deleteMajor(id).then(() => {
      getMajorList()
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
  getMajorList()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  getMajorList()
}

const getMajorList = () => {
  majorStore.getMajorList({ page: currentPage.value, size: pageSize.value }).then((response) => {
    majors.value = majorStore.majors
    total.value = response?.total as number
    totalPage.value = total.value / pageSize.value
  })
}

onMounted(() => {
  getMajorList()
})

const handlerAdd = () => {
  majorFormVisible.value = true
  nextTick(() => {
    majorFormRef.value?.resetFields()
  })
  major.value = {
    _id: null,
    majorname: ""
  }
}

let majorFormVisible = ref(false)

let major = ref<majorInfoData>({
  _id: null,
  majorname: ""
})

let rules = reactive<FormRules>({
  majorname: [{ required: true, message: "请输入学校名称", trigger: "blur" }]
})

const majorFormRef = ref<FormInstance>()

const addData = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async valid => {
    if (valid) {
      majorStore.addMajor(major.value).then(() => {
        majorFormVisible.value = false
        getMajorList()
      })
    }
  })
}

const updateData = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate(async valid => {
    if (valid) {
      majorStore.updateMajor(major.value).then(() => {
        majorFormVisible.value = false
        getMajorList()
      })
    }
  })
}
</script>

<style scoped></style>