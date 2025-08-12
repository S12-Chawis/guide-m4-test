const showUsers = document.getElementById('show-users-button')
const showPets = document.getElementById('show-pets-button')
const usersContainer = document.getElementById('users-table')

showUsers.addEventListener('click', showUserss)

async function showUserss() {
    try {
        let res = await fetch('/import-users');
        let data = await res.json();

        let html = '<table><tr><th>ID</th><th>Name</th><th>Age</th><th>Country</th></tr>';

        data.forEach(user => {
            html += `<tr>
                        <td>${user.id}</td>
                        <td>${user.name}</td>
                        <td>${user.age}</td>
                        <td>${user.country}</td>
                     </tr>`;
        });
        html += '</table>';

        usersContainer.innerHTML += html;
    } catch (error) {
        console.error('Error fetching users:', error);
    }
}