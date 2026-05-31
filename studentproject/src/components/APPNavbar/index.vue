<template>
    <div class="navbar">
        <el-menu :router="true"
        background-color="#545c64" 
        text-color="#fff" 
        :default-active="$route.path" 
        :default-openeds="['/students']"
        active-text-color="#ffd04b">
            <Menu :menuList="menuNodes" />
        </el-menu>
    </div>
</template>
<script setup lang="ts">
import menuList from "@/config/menuConfig";
import Menu from "./menu/index.vue"
import type { MenuData, MenuchildrenDta } from "./types/type"
import useUserStore from "@/store/modules/user"
import { useRoute } from "vue-router";

let userStore = useUserStore()
const $route = useRoute()

const hashAuth = (item: MenuData) => {
    const { index, isPublic } = item

    const menus = userStore.user?.role?.menus

    const username = userStore.user?.username

    if (username == "admin" || isPublic || menus?.indexOf(index) != -1) {
        return true
    } else if (item.children) {
        return item.children.find((child: MenuchildrenDta) => menus?.indexOf(child.index) != -1)
    } else {
        return false
    }
}

let menuNodes: any[] = []
const getMenuNdes = () => {
    menuList.forEach(item => {
        if (!item.children) {
            if (hashAuth(item)) {
                menuNodes.push(item)
            }
        } else {
            let tempArr: any = []
            item.children.forEach(i => {
                if (hashAuth(i)) {
                    tempArr.push(i)
                }
            })
            if (tempArr.length) {
                let obj = { ...item, children: tempArr }
                menuNodes.push(obj)
            }
        }
    })
}
getMenuNdes()




</script>
<style scoped>
.el-menu {
    border: 0;
}
</style>
