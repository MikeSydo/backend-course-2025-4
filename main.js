const { program } = require('commander'); 
const fs = require('fs'); 
const http = require('http');
const { URL } = require('url');

program
  .requiredOption('-i, --input <string>')
  .requiredOption('-h, --host <string>') 
  .requiredOption('-p, --port <number>', parseInt)
  
program.parse(process.argv);
const options = program.opts();

if (!fs.existsSync(options.input)) {
    console.error('Cannot find input file');
    process.exit(1);
}
if (!options.host) {
    console.error('Cannot find server address');
    process.exit(1);
}
if (!options.port) {
    console.error('Cannot find port');
    process.exit(1);
}

const server = http.createServer((req, res) => {
  res.end(JSON.stringify({
    data: 'Testing server',
  }));
});

server.listen(options.port, options.host, () => {
    console.log(`Server listening on http://${options.host}:${options.port}`);
});