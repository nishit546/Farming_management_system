
import { addUser, listUsers } from './src/lib/localStore.js';

try {
    console.log('Adding test user...');
    try {
        addUser({
            name: 'Test Admin',
            email: 'admin@test.com',
            password: 'hashed_password_123', // In real app this is bcrypt hash
            role: 'Admin'
        });
        console.log('User added.');
    } catch (e) {
        console.log('User might already exist:', e.message);
    }

    const users = listUsers();
    console.log('Users list:', users);
} catch (e) {
    console.error(e);
}
