import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
// mongodb+srv://wanipankaj1396_db_user:<db_password>@cluster0.pqgpeuz.mongodb.net/