import esbuild from 'esbuild'
import { readFileSync, promises as fs } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Read the HTML file
const htmlPath = join(__dirname, '../ui/ui.html')
const htmlContent = readFileSync(htmlPath, 'utf-8')

// Plugin to replace __html__ with the actual HTML content
const htmlPlugin = {
    name: 'html-replace',
    setup(build) {
        build.onLoad({ filter: /\.ts$/ }, async (args) => {
            const contents = await fs.readFile(args.path, 'utf8')
            const replaced = contents.replace(/__html__/g, JSON.stringify(htmlContent))
            return { contents: replaced, loader: 'ts' }
        })
    }
}

// Basic options
const options = {

    // Entry points and the path to the final bundle
    entryPoints: ['plugin/code.ts'],
    outdir: 'dist/plugin',

    // Whether to bundle together, minify and add a source map
    bundle: true,
    minify: true,
    sourcemap: true,

    // A target environment (esbuild doesn't support this option specified in tsconfig.json)
    target: 'es6',

    // Log level is specified in order to print basic information even when esbuild launched as an npm script from package.json
    logLevel: 'info',

    plugins: [htmlPlugin],

    define: {
        'process.env.EXAMPLE_API_KEY': JSON.stringify(process.env.EXAMPLE_API_KEY || '')
    }
}

// Different types of builds
const configs = {

    // The default one. Builds right away
    'build': () => esbuild.build(options),

    // The watching one. Sets the context first and starts the watchg process later
    'watch': () => esbuild.context(options).then(r => r.watch())
}

/* 
Run the config. A command of the type `node esbuild.js watch` should be used. The third element of the command will be treated as a config name
*/
await configs[process.argv[2]]()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })