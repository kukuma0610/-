import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // 서버 설정을 기본값으로 되돌려 포트 점유 및 로컬 보안 정책 충돌을 방지합니다.
})