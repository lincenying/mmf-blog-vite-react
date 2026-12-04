import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import { defineConfig, loadEnv } from 'vite'
import vitePluginImportus from 'vite-plugin-importus'

import pwaConfig from './vite.config.pwa.ts'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    const __dirname = path.dirname(fileURLToPath(import.meta.url))
    process.env = { ...process.env, ...loadEnv(mode, process.cwd()) }

    const config = {
        server: {
            port: 17778,
            proxy: {
                '/api': {
                    target: 'https://api.mmxiaowu.com',
                    changeOrigin: true,
                    rewrite: (path: string) => path.replace(/^\/api/, '/api'),
                },
            },
        },
        css: {
            preprocessorOptions: {},
        },
        resolve: {
            alias: {
                '@': path.join(__dirname, './src'),
                // 页面已通过 CDN 加载 jQuery，避免 toastr 再打进一份
                'jquery': path.join(__dirname, './src/shims/jquery.ts'),
            },
        },
        build: {
            target: 'es2022',
            modulePreload: {
                polyfill: false,
            },
            rolldownOptions: {
                output: {
                    codeSplitting: {
                        groups: [
                            {
                                name: 'react',
                                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                                priority: 30,
                            },
                            {
                                name: 'router',
                                test: /node_modules[\\/](react-router|react-transition-group)[\\/]/,
                                priority: 25,
                            },
                            {
                                name: 'redux',
                                test: /node_modules[\\/](@reduxjs[\\/]toolkit|react-redux|redux|reselect|immer|use-sync-external-store)[\\/]/,
                                priority: 20,
                            },
                            {
                                name: 'vendor',
                                test: /node_modules[\\/]/,
                                priority: 10,
                            },
                        ],
                    },
                },
            },
        },
        plugins: [
            react(),
            AutoImport({
                eslintrc: {
                    enabled: true,
                },
                include: [
                    /\.[tj]sx?$/, // .ts, .tsx, .js, .jsx
                    /\.md$/, // .md
                ],
                imports: [
                    'react',
                    'react-router',
                    'ahooks',
                    {
                        'react-redux': ['useSelector', 'useDispatch'],
                        '@/utils': ['setMessage'],
                    },
                ],
                dts: 'src/auto-imports.d.ts',
                dirs: [],

                resolvers: [],
                defaultExportByFilename: false,
                vueTemplate: false,
            }),
            vitePluginImportus([
                {
                    libraryName: 'antd',
                    libraryDirectory: 'es',
                    style: 'index',
                },
            ]),
            ...pwaConfig(),
            UnoCSS(),
        ],
    }

    return config
})
