import typescript from "@rollup/plugin-typescript";
import replace from "@rollup/plugin-replace";

export default {
    input: ["script/hs_scan.ts"],
    output: {
        format: "cjs",
        file: "dist/hs_scan.js"
    },
    watch: {
        chokidar: {
            usePolling: true
        }
    },
    plugins: [
        typescript({
            compilerOptions: { lib: ["es6", "dom"], target: "es6" },
            exclude: ["**/types/Xrm.ts"]
        }),
        replace({
          // todo: find exclusions
        })
    ]
};