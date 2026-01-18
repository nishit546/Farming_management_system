
const { addUser, listUsers } = require('./src/lib/localStore');

try {
    console.log('Adding test user...');
    addUser({
        name: 'Test Admin',
        email: 'admin@test.com',
        password: 'hashed_password_123',
        role: 'Admin'
    });
    console.log('User added.');

    const users = listUsers();
    console.log('Users list:', users);
} catch (e) {
    console.error(e);
}
