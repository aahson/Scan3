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
            Unify$a: "Unify",
            Unify$b: "Unify",
            Unify$c: "Unify",
            Unify$1: "Unify",
            Unify$2: "Unify",
            Unify$3: "Unify",
            Unify$4: "Unify",
            Unify$5: "Unify",
            Unify$6: "Unify",
            Unify$7: "Unify",
            Unify$8: "Unify",
            Unify$9: "Unify",
            "Unify$9.": "Unify."
        })
    ]
};