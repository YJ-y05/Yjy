import router from "./router";
import pinia from "./store";
import useUserStore from "./store/modules/user";

let userStore = useUserStore(pinia)

const publicPaths = ["/home", "/login", "/404"]

const hasRouteAuth = (path: string) => {
    const user = userStore.user
    if (!user) {
        return false
    }
    if (user.username === "admin") {
        return true
    }
    if (publicPaths.includes(path)) {
        return true
    }
    if (path.startsWith("/student/update")) {
        return user.role?.menus?.includes("/student") ?? false
    }
    return user.role?.menus?.includes(path) ?? false
}

router.beforeEach((to, from, next) => {
    const user = userStore.user

    if (user && user._id) {
        if (to.path == '/login') {
            next({ path: '/' })
        } else if (hasRouteAuth(to.path)) {
            next()
        } else {
            next({ path: '/home' })
        }
    } else {
        if (to.path == '/login') {
            next()
        } else {
            next({ path: "/login" })
        }
    }
})
