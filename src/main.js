import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
// NEW MODERN DESIGN SYSTEM
import "./styles/variables.css";
import "./styles/reset.css";
import "./styles/utilities.css";
import "./styles/auth.css";
import "./styles/shop.css";
import "./styles/shop-modals.css";
import "./styles/shop-cart.css";
import "./styles/checkout.css";
import "./styles/missing-styles.css";
import "./styles/light-theme.css";

createApp(App).use(router).mount("#app");
