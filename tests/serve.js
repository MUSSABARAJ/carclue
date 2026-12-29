// Serves a site folder for manual or CI runs and prints the base URL. Usage: node tests/serve.js <site folder> [port]
const {serve}=require('./server');process.env.HEADERS_FILE=process.env.HEADERS_FILE||'1';
serve(require('path').resolve(process.argv[2]||'.'),{},{},Number(process.argv[3]||0)).then(({base})=>{console.log(base);require('fs').writeFileSync('results/test-base-url.txt',base)});
