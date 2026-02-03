const fs = require('fs');
const path = require('path');

const CONTACTS_FILE = path.join(__dirname, 'contacts.json');

function loadContacts() {
    try {
        if (fs.existsSync(CONTACTS_FILE)) {
            const data = fs.readFileSync(CONTACTS_FILE, 'utf-8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Erro ao carregar contatos:', error.message);
    }
    return [];
}

function saveContact(contact) {
    const contacts = loadContacts();
    
    const newContact = {
        id: Date.now(),
        ...contact,
        createdAt: new Date().toISOString(),
        status: 'pending'
    };
    
    contacts.push(newContact);
    
    try {
        fs.writeFileSync(CONTACTS_FILE, JSON.stringify(contacts, null, 2));
        console.log(`[${new Date().toISOString()}] Novo contato recebido:`);
        console.log(`  Nome: ${newContact.name}`);
        console.log(`  Email: ${newContact.email}`);
        console.log(`  Assunto: ${newContact.subject}`);
        console.log(`  Mensagem: ${newContact.message.substring(0, 100)}...`);
        console.log('---');
        return newContact;
    } catch (error) {
        console.error('Erro ao salvar contato:', error.message);
        throw error;
    }
}

function validateContact(data) {
    const errors = [];
    
    if (!data.name || data.name.trim().length < 2) {
        errors.push('Nome deve ter pelo menos 2 caracteres');
    }
    
    if (!data.email || !isValidEmail(data.email)) {
        errors.push('Email invalido');
    }
    
    if (!data.subject || data.subject.trim().length < 3) {
        errors.push('Assunto deve ter pelo menos 3 caracteres');
    }
    
    if (!data.message || data.message.trim().length < 10) {
        errors.push('Mensagem deve ter pelo menos 10 caracteres');
    }
    
    return errors;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function getContacts() {
    return loadContacts();
}

module.exports = {
    saveContact,
    validateContact,
    getContacts
};
