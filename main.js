const { program } = require('commander'); 
const fs = require('fs'); 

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
if (!fs.existsSync(options.host)) {
    console.error('Cannot find server address');
    process.exit(1);
}
if (!fs.existsSync(options.port)) {
    console.error('Cannot find port');
    process.exit(1);
}