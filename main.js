const { program } = require('commander'); 
const fs = require('fs');
const http = require('http');
const { URL } = require('url');
const { XMLBuilder } = require('fast-xml-parser');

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

const server = http.createServer(async (req, res) => {
    try {
        const url = new URL(req.url, `http://${options.host}:${options.port}`);
        const params = url.searchParams;
        
        const data = await fs.promises.readFile(options.input, 'utf-8');
        
        if (!data || data.trim().length === 0) {
            const error = new Error('File is empty');
            error.statusCode = 400;
            throw error;
        }

        let passengersData;

        try {
            passengersData = data.trim().split('\n').map(line => JSON.parse(line));
        } catch (parseError) {
            const error = new Error('Failed to parse JSON data');
            error.statusCode = 400;
            throw error;
        }

        if (!passengersData || passengersData.length === 0) {
            const error = new Error('No passenger data found');
            error.statusCode = 400;
            throw error;
        }

        if (params.get('survived') === 'true') {
            passengersData = passengersData.filter(p => p.Survived === '1');
        }
        
        const passengers = passengersData.map(passenger => {
            const passengerData = {
                name: passenger.Name,
                ticket: passenger.Ticket
            };
            
            if (params.get('age') === 'true') {
                passengerData.age = passenger.Age !== null ? passenger.Age : 'N/A';
            }
            
            return passengerData;
        });
        
        const xmlBuilder = new XMLBuilder({
            format: true
        });
        
        const xmlData = xmlBuilder.build({
            passengers: {
                passenger: passengers
            }
        });
        
        res.writeHead(200, { 'Content-Type': 'application/xml' });
        res.end(xmlData);
    } catch (error) {
        res.writeHead(error.statusCode, { 'Content-Type': 'text/plain' });
        res.end(`Error: ${error.message}`);
    }
});

server.listen(options.port, options.host, () => {
    console.log(`Server listening on http://${options.host}:${options.port}`);
});