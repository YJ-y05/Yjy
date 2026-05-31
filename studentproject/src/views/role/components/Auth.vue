<template>
    <div>
        <el-form :model="updateRole" :rules="rules" ref="roleForm" label-width='100px' label-position='right'
            style="width: 400px;">
            <el-form-item label="角色名称" prop="name">
                <el-input v-model="updateRole.name" placeholder="请输入角色名称" />
            </el-form-item>
        </el-form>
        <el-tree :data="authList" @check-change="handleCheckChange" node-key="index" :default-expand-all="true"
        :default-checked-keys="checkedKeys" :show-checkbox="true" />
    </div>
</template>

<script setup lang="ts">
import type {roleInfoData} from "@/api/role/type"
import { FormInstance,FormRules } from "element-plus";
import { onMounted, reactive,ref } from "vue";
import menuList from "@/config/menuConfig";


interface Tree{
    index:string
}

const roleForm = ref<FormInstance>()
const props = defineProps(['role'])


const updateRole = reactive<roleInfoData>({
    name:"",
    menus: []
})

const rules = reactive<FormRules>({
    name:[
    {required:true,trigger:'blur',message:"请输入角色名称"}
  ]
})

const authList = ref([])

const checkedKeys = reactive<string[]>([])

const handleCheckChange = (data:Tree,checked:boolean)  =>{
    if(checked){
        if(data.index != "/students" && checkedKeys.indexOf(data.index) == -1){
            checkedKeys.push(data.index)
        }
    }else{
        if(checkedKeys.indexOf(data.index) != -1){
            checkedKeys.splice(checkedKeys.indexOf(data.index),1)
        }
    }
}

onMounted(()=>{
    authList.value = getAuthNodes(menuList)

    Object.assign(updateRole, props.role)

    checkedKeys.splice(0, checkedKeys.length, ...(props.role.menus || []))
})

const getAuthNodes = (menuList:any)=>{
    return menuList.map((item:any)=>{
        if(!item.children){
            return {
                index:item.index,
                label:item.title
            }
        }else{
            return{
                index:item.index,
                label:item.title,
                children:getAuthNodes(item.children)
            }
        }
    })
}

const getMenus = () =>{
  updateRole.menus = [...checkedKeys]
  return updateRole
}

defineExpose({
  getMenus
})

</script>

<style scoped></style>
