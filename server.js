const http = require('http');
const EventEmitter = require('events');
const fs = require('fs');

const Logger = new EventEmitter();

Logger.on('logged', (log) => {
    console.log(`New log entry added: ${log}`)
})

const server = http.createServer((req, res) => {
    const method = req.method;
    const url = req.url;
    if (url === '/' && method === 'GET') {
        res.end("Server is running");
    } else if (url === '/logs' && method === 'GET') {
        if (fs.existsSync('logs.txt')) {
            console.log('logs.txt exists');
        } else {
            fs.writeFile('logs.txt', '', (err) => {
                if (err) {
                    console.error(err);
                } else {
                    console.log('logs.txt created successfully');
                }
            });
        }
        const logs = fs.readFile('logs.txt', (err, data) => {
            if (err) {
                console.error(err);
            } else {
                res.end(data);
            }
        });
    } else if (url === '/log' && method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk;
        });
    
        req.on('end', () => {
            fs.appendFile("logs.txt", body + "\n", (err) => {
                if (err) {
                    console.error("Error writing file", err);
                    res.statusCode = 500;
                    return res.end("Server Error");
                }
    
                Logger.emit("logged", body);
                res.end("Logged");
            });
        });
    }
     else {
        res.statusCode = 404;
        res.end('Invalid link');
    }
});

server.listen(3000, () => {
    console.log('Server listening on port 3000');
});

