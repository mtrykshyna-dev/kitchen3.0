'use strict';
// Форма замовлення: вибір страви, валідація, вартість і підсумок.
const orderForm = document.getElementById('orderForm');
const studentNameInput = document.getElementById('studentName');
const studentClassSelect = document.getElementById('studentClass');
const selectedDishInput = document.getElementById('selectedDish');
const quantityInput = document.getElementById('quantity');
const orderPrice = document.getElementById('orderPrice');
const orderSummary = document.getElementById('orderSummary');
let selectedDish = null;

function isValidQuantity(value) {
    // Number('') дає 0, тому порожнє значення відсікаємо окремо.
    if (value === null || value === undefined || String(value).trim() === '')
        return false;
    const number = Number(value);
    return Number.isInteger(number) && number >= 1 && number <= 5;
}

function selectDish(dish) {
    selectedDish = dish;
    selectedDishInput.value = dish.name;
    setFieldError('selectedDish', '');
    updatePrice();
    orderSummary.hidden = true;
    document.getElementById('order').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const error = document.getElementById(({ studentName: 'nameError', studentClass: 'classError', selectedDish: 'dishError', quantity: 'quantityError' })[fieldId]);
    input.setAttribute('aria-invalid', String(Boolean(message)));
    error.textContent = message;
}

function getAllowedClasses() {
    return Array.from(studentClassSelect.options)
        .map(option => option.value)
        .filter(value => value !== '');
}

function validateOrder() {
    let isValid = true;

    const name = studentNameInput.value.trim();
    if (name === '') {
        setFieldError('studentName', 'Вкажіть ім\'я учня.');
        isValid = false;
    } else if (name.length < 2) {
        setFieldError('studentName', 'Ім\'я має містити щонайменше 2 символи.');
        isValid = false;
    } else {
        setFieldError('studentName', '');
    }

    if (!getAllowedClasses().includes(studentClassSelect.value)) {
        setFieldError('studentClass', 'Оберіть клас зі списку.');
        isValid = false;
    } else {
        setFieldError('studentClass', '');
    }

    if (!selectedDish) {
        setFieldError('selectedDish', 'Оберіть страву: натисніть «Замовити» в меню.');
        isValid = false;
    } else {
        setFieldError('selectedDish', '');
    }

    if (!isValidQuantity(quantityInput.value)) {
        setFieldError('quantity', 'Кількість — ціле число від 1 до 5.');
        isValid = false;
    } else {
        setFieldError('quantity', '');
    }

    return isValid;
}

// Вартість = ціна × кількість; null, якщо дані некоректні.
function calculateTotal() {
    if (!selectedDish || !isValidQuantity(quantityInput.value))
        return null;
    return selectedDish.price * Number(quantityInput.value);
}

function updatePrice() {
    if (!selectedDish) {
        orderPrice.textContent = 'Вартість: оберіть страву';
        return;
    }
    const total = calculateTotal();
    orderPrice.textContent = total === null
        ? `Ціна за порцію: ${selectedDish.price} грн`
        : `Ціна за порцію: ${selectedDish.price} грн · Разом: ${total} грн`;
}

function resetConfirmation() {
    // Після зміни даних ховаємо попередній успішний підсумок.
    orderSummary.hidden = true;
    updatePrice();
}

function showSummary(total) {
    const quantity = Number(quantityInput.value);
    const title = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = 'Дані перевірено. Навчальне замовлення сформовано.';
    title.append(strong);

    const details = document.createElement('ul');
    const rows = [
        `Учень: ${studentNameInput.value.trim()}`,
        `Клас: ${studentClassSelect.value}`,
        `Страва: ${selectedDish.name}`,
        `Кількість: ${quantity}`,
        `Разом: ${total} грн`
    ];
    for (const text of rows) {
        const li = document.createElement('li');
        li.textContent = text;
        details.append(li);
    }

    const note = document.createElement('p');
    note.textContent = 'Замовлення не надіслано.';

    orderSummary.replaceChildren(title, details, note);
    orderSummary.hidden = false;
}

orderForm.addEventListener('input', resetConfirmation);
orderForm.addEventListener('change', resetConfirmation);
orderForm.addEventListener('submit', event => {
    event.preventDefault();
    orderSummary.hidden = true;
    if (!validateOrder())
        return;
    const total = calculateTotal();
    if (total === null)
        return;
    showSummary(total);
});

window.CanteenOrder = { selectDish, isValidQuantity };
