import { createApp } from 'vue'
import ViewUIPlus from 'view-ui-plus'
import RootApp from './App.vue'
import router from '@/router'
import { installStore } from '@/store'
import 'view-ui-plus/dist/styles/viewuiplus.css'
import '@/styles/theme.less'
import '@/styles/global.less'

const app = createApp(RootApp)

installStore(app)
app.use(ViewUIPlus)
app.use(router)

app.mount('#app')
