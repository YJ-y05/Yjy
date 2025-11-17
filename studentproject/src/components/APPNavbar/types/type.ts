export interface MenuData {
    title: string,
    index: string,
    icon: string,
    isPublic?: boolean,
    children?: MenuchildrenDta[]
}
export interface MenuchildrenDta {
    title: string,
    index: string,
    icon: string,
}