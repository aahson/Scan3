import typescript from '@rollup/plugin-typescript';

export default {
  // input: 'script/hs_scan.ts',
  input: ["script/hs_scan.ts"],
  output: {
    format: "cjs",
    file: "dist/hs_scan.js",
    // dir: "dist",
    // name: "hs_scan.js",
  },
  watch: {
    chokidar: {
      usePolling: true,
    },
  },
  plugins: [
    typescript({ compilerOptions: { lib: ['es6', 'dom'], target: 'es6' }, exclude: ['**/types/Xrm.ts'] })
    // typescript(),
  ],
};