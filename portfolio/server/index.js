const http = require('http');
const fs = require('fs');
const path = require('path');
const { saveContact, validateContact, getContacts } = require('./contact');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2'
};

function getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    return MIME_TYPES[ext] || 'application/octet-stream';
}

function serveStatic(res, filePath) {
    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end('<h1>404 - Arquivo nao encontrado</h1>');
            return;
        }
        
        res.writeHead(200, { 'Content-Type': getMimeType(filePath) });
        res.end(data);
    });
}

function parseBody(req, callback) {
    let body = '';
    
    req.on('data', chunk => {
        body += chunk.toString();
        if (body.length > 1e6) {
            req.destroy();
        }
    });
    
    req.on('end', () => {
        try {
            callback(null, JSON.parse(body));
        } catch (error) {
            callback(error, null);
        }
    });
}

function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
    const { method, url } = req;
    
    if (method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        res.end();
        return;
    }
    
    if (method === 'POST' && url === '/api/contact') {
        parseBody(req, (err, data) => {
            if (err) {
                sendJSON(res, 400, { error: 'JSON invalido' });
                return;
            }
            
            const errors = validateContact(data);
            if (errors.length > 0) {
                sendJSON(res, 400, { error: errors.join(', ') });
                return;
            }
            
            try {
                const contact = saveContact(data);
                sendJSON(res, 200, { 
                    success: true, 
                    message: 'Mensagem recebida com sucesso',
                    id: contact.id
                });
            } catch (error) {
                sendJSON(res, 500, { error: 'Erro ao processar mensagem' });
            }
        });
        return;
    }
    
    if (method === 'GET' && url === '/api/contacts') {
        const contacts = getContacts();
        sendJSON(res, 200, contacts);
        return;
    }
    
    let filePath = path.join(PUBLIC_DIR, url === '/' ? 'index.html' : url);
    
    if (!path.extname(filePath)) {
        filePath += '.html';
    }
    
    const normalizedPath = path.normalize(filePath);
    if (!normalizedPath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/html' });
        res.end('<h1>403 - Acesso negado</h1>');
        return;
    }
    
    serveStatic(res, filePath);
});

server.listen(PORT, () => {
    console.log('');
    console.log('========================================');
    console.log('  dev.studio - Backend Demo');
    console.log('========================================');
    console.log('');
    console.log(`  Servidor rodando em: http://localhost:${PORT}`);
    console.log('');
    console.log('  Endpoints disponiveis:');
    console.log('  - GET  /           -> Paginas estaticas');
    console.log('  - POST /api/contact -> Enviar mensagem');
    console.log('  - GET  /api/contacts -> Listar mensagens');
    console.log('');
    console.log('  Para integrar com backend real:');
    console.log('  1. Substitua saveContact() por envio de email');
    console.log('  2. Ou conecte a um banco de dados');
    console.log('  3. Ou integre com CRM/webhook externo');
    console.log('');
    console.log('  Pressione Ctrl+C para encerrar');
    console.log('========================================');
    console.log('');
});
