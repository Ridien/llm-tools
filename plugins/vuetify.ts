// import this after install `@mdi/font` package
import '@mdi/font/css/materialdesignicons.css'

import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default defineNuxtPlugin((app) => {
  const vuetify = createVuetify({
    components,
    directives,
    theme: {
      themes: {
        light: {
          colors: {
            primary: '#607D8B', // A shade of grey (Steel Blue)
            secondary: '#9E9E9E', // Another shade of grey
          },
        },
      },
    },
  })
  app.vueApp.use(vuetify)
})