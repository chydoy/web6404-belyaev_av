class VisitRequest {
    constructor(name, email, visitDate) {
        this.name = name;
        this.email = email;
        this.visitDate = visitDate;
    }

    printInfo() {
        console.log(
            `=== Заявка на экскурсию (RetroTech 80s) ===\n` +
            `Посетитель: ${this.name}\n` +
            `Email: ${this.email}\n` +
            `Дата визита: ${this.visitDate}`
        );
    }
}

const form = document.querySelector('#visit-form');

if (form) {
    const nameInput = document.querySelector('#visitor-name');
    const emailInput = document.querySelector('#visitor-email');
    const dateInput = document.querySelector('#visit-date');
    const hint = document.querySelector('#form-hint');

    function showHint(text, isError) {
        hint.textContent = text;
        if (isError) {
            hint.classList.add('visit-form__hint_error');
        } else {
            hint.classList.remove('visit-form__hint_error');
        }
    }

    function validateForm() {
        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const date = dateInput.value;

        if (name.length < 2) {
            showHint('Введите имя (минимум 2 символа)', true);
            return false;
        }
        if (!email.includes('@')) {
            showHint('Введите корректный email (должен быть символ @)', true);
            return false;
        }
        if (date === '') {
            showHint('Выберите дату экскурсии', true);
            return false;
        }

        showHint('Данные заполнены верно', false);
        return true;
    }

    nameInput.addEventListener('input', validateForm);
    emailInput.addEventListener('input', validateForm);
    dateInput.addEventListener('input', validateForm);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        const request = new VisitRequest(
            nameInput.value.trim(),
            emailInput.value.trim(),
            dateInput.value
        );
        request.printInfo();

        try {
            const response = await fetch('http://localhost:8000/requests', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(request)
            });

            if (!response.ok) {
                throw new Error('Ошибка HTTP: ' + response.status);
            }

            showHint('Заявка успешно отправлена!', false);
            form.reset();
        } catch (error) {
            console.error('Произошла ошибка!', error);
            showHint('Ошибка при отправке: ' + error.message, true);
        }
    });
}

const tbody = document.querySelector('#specs-body');

async function loadSpecs() {
    try {
        const response = await fetch('http://localhost:8000/specs');
        if (!response.ok) {
            throw new Error('Ошибка HTTP: ' + response.status);
        }

        const result = await response.json();
        tbody.innerHTML = '';

        for (let i = 0; i < result.data.length; i++) {
            const item = result.data[i];
            const tr = document.createElement('tr');
            tr.className = 'specs-table__row';

            const values = [item.model, item.cpu, item.ram, item.year, item.price];
            const classes = [
                'specs-table__cell specs-table__cell_left',
                'specs-table__cell specs-table__cell_center',
                'specs-table__cell specs-table__cell_center',
                'specs-table__cell specs-table__cell_center',
                'specs-table__cell specs-table__cell_right'
            ];

            for (let j = 0; j < values.length; j++) {
                const td = document.createElement('td');
                td.className = classes[j];
                td.textContent = values[j];
                tr.append(td);
            }

            tbody.append(tr);
        }
    } catch (error) {
        console.error('Произошла ошибка!', error);
        tbody.innerHTML = '';
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.className = 'specs-table__cell specs-table__cell_center';
        td.colSpan = 5;
        td.textContent = 'Не удалось загрузить таблицу: ' + error.message;
        tr.append(td);
        tbody.append(tr);
    }
}

if (tbody) {
    loadSpecs();
    setInterval(loadSpecs, 300000);
}
