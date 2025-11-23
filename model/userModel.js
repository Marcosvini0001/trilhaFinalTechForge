const users = [];
let nextId = 1;

export function addUser({ username, email, passwordHash }) {
  const user = {
    id: nextId++,
    username,
    email,
    passwordHash
  };
  users.push(user);
  return user;
}

export function findByUsername(username) {
  return users.find(u => u.username === username);
}

export function findByEmail(email) {
  return users.find(u => u.email === email);
}

export function findById(id) {
  return users.find(u => u.id === id);
}

export function getAllUsers() {
  return users.slice();
}