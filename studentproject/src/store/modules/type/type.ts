import type { userInfoData } from "@/api/user/type"
import { roleInfoData } from "@/api/role/type"
import { schoolInfoData } from "@/api/school/type"
import { majorInfoData } from "@/api/major/type"
import { classInfoData } from "@/api/class/type"
import { studentInfoData } from "@/api/student/type"

export interface UserState{
    user : userInfoData | null,
    users:userInfoData[]
}

export interface RoleStore{
    roles:roleInfoData[] |undefined
}

export interface SchoolState{
    schools:schoolInfoData[] | undefined
}

export interface MajorState{
    majors:majorInfoData[] | undefined
}

export interface ClassState{
    classes:classInfoData[] | undefined
}
export interface StudentState{
    students:studentInfoData[] | undefined
}