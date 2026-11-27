import { defineConfig } from 'vite'

// 明确绑定 IPv4 回环：Node 在 Windows 上把 localhost 解析为 ::1，
// 默认只监听 IPv6，导致 127.0.0.1:5173 连不上（AI 工具常用这个地址）。
// 绑定 127.0.0.1 后，localhost 与 127.0.0.1 都能访问。
export default defineConfig({
	server: {
		host: '127.0.0.1',
		port: 5173,
		strictPort: true,
	},
})
