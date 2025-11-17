<template>
    <div class="student-update">
        <el-button :icon="ArrowLeft" circle @click="$router.push('/student')" />
        <el-form status-icon label-width="100px" label-position="right" :rules="rules" class="update-form"
            style="width: 100%;height: 100%;" ref="studentFormRef" :model="updateStudent">
            <el-form-item label="姓名" prop="name">
                <el-input v-model="updateStudent.name" />
            </el-form-item>
            <el-form-item prop="gender" label="性别">
                <el-select v-model="updateStudent.gender" placeholder="请选择">
                    <el-option v-for="option in genderOptions" :key="option._id" :label="option.name"
                        :value="option._id" />
                </el-select>
            </el-form-item>

            <el-form-item prop="school" label="所在学校">
                <el-autocomplete v-model="updateStudent.school" :fetch-suggestions="querySearchSchool"
                    class="inline-input" />
            </el-form-item>
            <el-form-item prop="major" label="专业">
                <el-autocomplete v-model="updateStudent.major" :fetch-suggestions="querySearchMajor"
                    class="inline-input" />
            </el-form-item>
            <el-form-item prop="grade" label="年级">
                <el-select v-model="updateStudent.grade" placeholder="请选择">
                    <el-option v-for="option in gradeOptions" :key="option._id" :label="option.name"
                        :value="option._id" />
                </el-select>
            </el-form-item>
            <el-form-item prop="education" label="学历">
                <el-select v-model="updateStudent.education" placeholder="请选择">
                    <el-option v-for="option in educationOptions" :key="option._id" :label="option.name"
                        :value="option._id" />
                </el-select>
            </el-form-item>
            <el-form-item prop="direction" label="学习方向">
                <el-select v-model="updateStudent.direction" placeholder="请选择">
                    <el-option v-for="option in directionOptions" :key="option._id" :label="option.name"
                        :value="option._id" />
                </el-select>
            </el-form-item>
            <el-form-item label="身份证号码" prop="id_number">
                <el-input v-model="updateStudent.id_number" />
            </el-form-item>
            <el-form-item label="联系电话" prop="phone">
                <el-input v-model="updateStudent.phone" />
            </el-form-item>
            <el-form-item label="家长姓名" prop="parent">
                <el-input v-model="updateStudent.parent" />
            </el-form-item>
            <el-form-item label="家长联系电话" prop="parent_phone">
                <el-input v-model="updateStudent.parent_phone" />
            </el-form-item>
            <el-form-item label="家庭住址" prop="address">
                <el-input v-model="updateStudent.address" />
            </el-form-item>
            <el-form-item label="QQ号码" prop="qq">
                <el-input v-model="updateStudent.qq" />
            </el-form-item>
            <el-form-item label="所在班级" prop="class">
                <el-select v-model="updateStudent.class" class="filter-item" placeholder="请点击选择">
                    <el-option v-for="option in classOptions" :key="option._id" :label="option.classname"
                        :value="option._id" />
                </el-select>
            </el-form-item>
            <el-form-item label="入学时间" prop="admission_date">
                <el-date-picker v-model="updateStudent.admission_date" type="date" placeholder="请点击选择"
                    value-format="YYYY-MM-DD" />
            </el-form-item>
            <el-form-item label="授课教师" prop="teacher_id">
                <el-select v-model="updateStudent.teacher_id" class="filter-item" placeholder="请点击选择">
                    <el-option v-for="option in teacherOptions" :key="option._id" :label="option.name"
                        :value="option._id" />
                </el-select>
            </el-form-item>
            <el-form-item label="学管" prop="manager_id">
                <el-select v-model="updateStudent.manager_id" class="filter-item" placeholder="请点击选择">
                    <el-option v-for="option in managerOptions" :key="option._id" :label="option.name"
                        :value="option._id" />
                </el-select>
            </el-form-item>
            <el-form-item label="照片" prop="note">
                <el-upload :action="baseApi + '/manage/img/upload'" list-type="picture-card" :auto-upload="true"
                    name="image" accept="image/*" :file-list="fileList" :on-change="handleChange">
                    <el-icon>
                        <Plus />
                    </el-icon>

                    <template #file="{ file }">
                        <div>
                            <img class="el-upload-list__item-thumbnail" :src="file.url" alt="" />
                            <span class="el-upload-list__item-actions">
                                <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
                                    <el-icon><zoom-in /></el-icon>
                                </span>
                                <span v-if="!disabled" class="el-upload-list__item-delete" @click="handleRemove(file)">
                                    <el-icon>
                                        <Delete />
                                    </el-icon>
                                </span>
                            </span>
                        </div>
                    </template>
                </el-upload>
                <el-dialog v-model="dialogVisible">
                    <img w-full :src="dialogImageUrl" width="100%" alt="Preview Image" />
                </el-dialog>
            </el-form-item>
            <el-form-item label="备注" prop="note">
                <Editor v-model="updateStudent.note" :api-key="tiny.apiKey" :init="tiny.init" />
            </el-form-item>
        </el-form>
        <div slot="footer" class="dialog-footer">
            <el-button type="primary" @click="
                updateStudent._id === null
                    ? addData(studentFormRef)
                    : updateData(studentFormRef)
                ">
                确 定
            </el-button>
        </div>
    </div>
</template>
<script setup lang="ts">
import { ArrowLeft, Delete } from "@element-plus/icons-vue"
import { reactive, ref } from 'vue';
import useClassStore from '@/store/modules/class';
import useRoleStore from '@/store/modules/role';
import useUserStore from '@/store/modules/user';
import useSchoolStore from '@/store/modules/school';
import useStudentStore from '@/store/modules/student';
import { roleInfoData } from '@/api/role/type';
import { userInfoData } from '@/api/user/type';
import { classInfoData } from '@/api/class/type';
import useMajorStore from "@/store/modules/major";
import { onMounted } from "vue";
import { FormInstance, UploadFile, UploadProps, UploadUserFile } from "element-plus";
import { schoolInfoData } from "@/api/school/type";
import { majorInfoData } from "@/api/major/type";
import request from "@/utils/request";
import { useRoute } from "vue-router";
import { useRouter } from "vue-router";
import Editor from "@tinymce/tinymce-vue";
import { studentInfoData } from "@/api/student/type";

const classStore = useClassStore()
const roleStore = useRoleStore()
const userStore = useUserStore()
const schoolStore = useSchoolStore()
const studentStore = useStudentStore()
let majorStore = useMajorStore()

const updateStudent = ref<studentInfoData>({
    _id: null,
    name: '', //姓名
    gender: '', //性别
    school: '', //学校
    major: '', //专业
    grade: '', //年级
    education: '', //学历
    direction: '', //学习方向
    id_number: '', //身份号码
    phone: '', //电话号码
    parent: '', //家长姓名
    parent_phone: '', //家长联系电话
    address: '', //家庭住址
    qq: '', //QQ号码
    class: '', //所在班级
    admission_date: '', //入学时间
    teacher_id: '', //教师id
    manager_id: '', //学管id
    pictures: [''], //照片数组
    note: '', //备注信息
})

let roleOptions = ref<roleInfoData[] | undefined>([])

let userOptions = ref<userInfoData[] | undefined>([])

let classOptions = ref<classInfoData[] | undefined>([])

let schoolOptions = ref<schoolInfoData[] | undefined>([])

let majorOptions = ref<majorInfoData[] | undefined>([])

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

const getSchoolList = () => {
    if (schoolStore.schools?.length) {
        schoolOptions.value = schoolStore.schools
    } else {
        schoolStore.getSchoolAll().then(() => {
            schoolOptions.value = schoolStore.schools
        })
    }
}

const getMajorList = () => {
    if (majorStore.majors?.length) {
        majorOptions.value = majorStore.majors
    } else {
        majorStore.getMajorAll().then(() => {
            majorOptions.value = majorStore.majors
        })
    }
}

onMounted(() => {
    getRoleList()
    getUserList()
    getClassList()
    getSchoolList()
    getMajorList()
    getStudent()
})
const studentFormRef = ref<FormInstance>()

const validateIdNumber = (_rule: any, value: any, callback: any) => {
    value = value.trim()
    const _ID = /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dxx]$/
    if (_ID.test(value)) {
        callback()
    } else {
        callback(new Error("请输入正确的身份证号码"))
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

const rules = reactive({
    name: [{ message: "请输入姓名", trigger: 'blur', required: true }],
    gender: [{ message: "请输入性别", trigger: 'blur', required: true }],
    direction: [{ message: "请选择学习方向", trigger: 'blur', required: true }],
    class: [{ message: "请选择班级", trigger: 'blur', required: true }],
    admission_date: [{ message: "请选择入学时间", trigger: 'blur', required: true }],
    teacher_id: [{ message: "请选择教师", trigger: 'blur', required: true }],
    manager_id: [{ message: "请选择学管", trigger: 'blur', required: true }],
    id_number: [{ validator: validateIdNumber, trigger: 'blur', required: true }],
    phone: [{ validator: validatePhone, trigger: ['blur', "change"], required: true }]
})

const querySearchSchool = (queryString: any, cb: any) => {
    schoolOptions.value?.forEach(item => {
        return item.value = item.schoolname
    })
    var result = queryString ? schoolOptions.value?.filter(createFilter(queryString)) : schoolOptions.value
    cb(result)
}

const querySearchMajor = (queryString: any, cb: any) => {
    majorOptions.value?.forEach(item => {
        return item.value = item.majorname
    })
    var result = queryString ? majorOptions.value?.filter(createFilter(queryString)) : majorOptions.value
    cb(result)
}

const createFilter = (queryString: string) => {
    return (restaurant: any) => {
        return (
            restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) == 0
        )
    }
}

const baseApi = import.meta.env.VITE_APP_BASE_API
const fileList = ref<UploadUserFile[]>([])

const disabled = ref(false)

const dialogVisible = ref(false)
const dialogImageUrl = ref<string | undefined>("")

const handleChange: UploadProps['onChange'] = (uploadFile, uploadFiles) => {
    if (uploadFile.status == "success") {
        const result: any = uploadFile.response
        console.log(result);

        if (result.status == 0) {
            const { name, url } = result.data
            uploadFile = uploadFiles[uploadFiles.length - 1];
            uploadFile.name = name
            uploadFile.url = url
        }
    }
    fileList.value = uploadFiles
}

const handlePictureCardPreview = (file: UploadFile) => {
    dialogImageUrl.value = file.url
    dialogVisible.value = true
}

const handleRemove = (file: UploadFile) => {
    request.post<any, any>("/manage/img/delete", { name: file.name }).then(res => {
        if (res.status == 0) {
            fileList.value.splice(fileList.value.indexOf(file), 1)
        }
    })
}

const getImgs = () => {
    return fileList.value.map((item) => item.name)
}

const tiny = reactive({
    apiKey: "w8593t1vo6t8c9rf9zdr5m40p28g9j790kfdk0lema1vq658",
    init: {
        toolbar_mode: 'sliding',
        plugins: 'anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount checklist mediaembed casechange export formatpainter pageembed linkchecker a11ychecker tinymcespellchecker permanentpen powerpaste advtable advcode editimage advtemplate ai mentions tinycomments tableofcontents footnotes mergetags autocorrect typography inlinecss',
        toolbar: 'undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | link image media table mergetags | addcomment showcomments | spellcheckdialog a11ycheck typography | align lineheight | checklist numlist bullist indent outdent | emoticons charmap | removeformat',
        tinycomments_mode: 'embedded',
        tinycomments_author: 'Author name',
        mergetags_list: [
            { value: 'First.Name', title: 'First Name' },
            { value: 'Email', title: 'Email' },
        ],
        ai_request: (_request: any, respondWith: any) => respondWith.string(() => Promise.reject("See docs to implement AI Assistant")),
    }
})

let $route = useRoute()
let $router = useRouter()

const addData = (formEl: FormInstance | undefined) => {
    if (!formEl) {
        return
    }
    formEl.validate(async valid => {
        if (valid) {
            updateStudent.value.pictures = getImgs()
            studentStore.addStudent(updateStudent.value).then(() => {
                $router.replace("/student")
            })
        }
    })
}

const getStudent = () => {
    const { _id } = $route.params
    if (_id != "-1") {
        studentStore.getStudentById(_id as string).then(res => {
            updateStudent.value = res as studentInfoData
            const { pictures } = res as studentInfoData
            if (pictures && pictures.length != 0) {
                fileList.value = pictures.map(item => ({
                    name: item,
                    url: baseApi + "/upload/" + item
                }))
            }
        })
    }
}   


const updateData = (formEl:FormInstance | undefined) =>{
    if(!formEl){
        return
    }
    formEl.validate(async valid =>{
        if(valid){
            updateStudent.value.pictures = getImgs()
            studentStore.updateStudent(updateStudent.value).then(() =>{
                $router.replace("/student")
            })
        }
    })
}
</script>
<style scoped></style>
